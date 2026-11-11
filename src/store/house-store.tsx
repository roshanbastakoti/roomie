import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { addDays, daysFromToday, daysUntilSunday, isoInDays } from './dates';
import { balancesFor, type Balance } from './money';
import type { Chore, Expense, House, Settlement, User } from './types';

// Local store for the prototype, saved to the phone with AsyncStorage so a reload doesn't wipe it.
// Every action below maps to one Firebase call later (signIn -> Firebase Auth, add -> addDoc,
// update -> updateDoc, delete -> deleteDoc), so screens won't need to change.

const seedUsers: User[] = [
  { id: 'u1', name: 'Roshan Bastakoti', email: 'roshan@gmail.com', photoUrl: null, payId: '0412 555 019', houseId: 'h1' },
  { id: 'u2', name: 'Mek', email: 'mek@gmail.com', photoUrl: null, payId: 'mek@gmail.com', houseId: 'h1' },
  { id: 'u3', name: 'Zing', email: 'zing@gmail.com', photoUrl: null, payId: null, houseId: 'h1' },
];

const seedHouses: House[] = [{ id: 'h1', name: 'RoshanHome', inviteCode: 'RSH482', adminId: 'u1', members: ['u1', 'u2', 'u3'] }];

const everyone = ['u1', 'u2', 'u3'];
const sunday = isoInDays(daysUntilSunday());
const seedChores: Chore[] = [
  { id: 'c1', houseId: 'h1', title: 'Red bin out (general waste)', assignedTo: 'u1', isDone: false, dueDate: sunday, repeat: 'weekly', rotation: everyone, lastDoneBy: 'u3' },
  { id: 'c2', houseId: 'h1', title: 'Yellow bin out (recycling)', assignedTo: 'u2', isDone: false, dueDate: sunday, repeat: 'fortnightly', rotation: everyone, lastDoneBy: 'u1' },
  { id: 'c3', houseId: 'h1', title: 'Clean the bathroom', assignedTo: 'u3', isDone: false, dueDate: isoInDays(1), repeat: 'weekly', rotation: ['u2', 'u3', 'u1'], lastDoneBy: 'u2' },
  { id: 'c4', houseId: 'h1', title: 'Wipe kitchen benches', assignedTo: 'u1', isDone: false, dueDate: isoInDays(2), repeat: 'weekly', rotation: everyone, lastDoneBy: 'u3' },
  { id: 'c5', houseId: 'h1', title: 'Mop the hallway', assignedTo: 'u2', isDone: false, dueDate: isoInDays(-1), repeat: 'none', rotation: [], lastDoneBy: null },
  { id: 'c6', houseId: 'h1', title: 'Defrost the freezer', assignedTo: 'u3', isDone: true, dueDate: isoInDays(-3), repeat: 'none', rotation: [], lastDoneBy: 'u3' },
];

// Balances these produce: Roshan owes Mek $52.20, Zing owes Roshan $32.34 (already sent, waiting
// for Roshan to confirm), and Zing owes Mek $52.54. That covers every state in the demo.
const daysAgo = (n: number) => new Date(Date.now() - n * 86400000).toISOString();
const seedExpenses: Expense[] = [
  { id: 'e1', houseId: 'h1', title: 'Woolies groceries', amount: 90, receiptUrl: null, paidBy: 'u1', splitBetween: everyone, createdAt: daysAgo(0) },
  { id: 'e2', houseId: 'h1', title: 'Electricity bill', amount: 246.6, receiptUrl: null, paidBy: 'u2', splitBetween: everyone, createdAt: daysAgo(2) },
  { id: 'e3', houseId: 'h1', title: 'Pizza night', amount: 64, receiptUrl: null, paidBy: 'u1', splitBetween: ['u1', 'u3'], createdAt: daysAgo(3) },
  { id: 'e4', houseId: 'h1', title: 'Internet (October)', amount: 89, receiptUrl: null, paidBy: 'u3', splitBetween: everyone, createdAt: daysAgo(5) },
];

const seedSettlements: Settlement[] = [
  { id: 's1', houseId: 'h1', fromUser: 'u3', toUser: 'u1', amount: 32.34, status: 'pending', createdAt: daysAgo(0) },
];

// Unique across reloads, so saved data never clashes with new records.
const newId = (prefix: string) => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

// Demo accounts share one password. Real passwords move to Firebase Auth and are never stored here.
const DEMO_PASSWORD = '123456';
const seedPasswords: Record<string, string> = Object.fromEntries(seedUsers.map((u) => [u.id, DEMO_PASSWORD]));

// Bump the version whenever the demo data changes, so phones drop their old saved copy.
const STORAGE_KEY = 'roomie:data:v2';

function makeInviteCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

// Where a repeating chore goes after it's done: next person in the rotation, next due date in the future.
export function nextTurn(chore: Chore) {
  const step = chore.repeat === 'fortnightly' ? 14 : 7;
  let dueDate = addDays(chore.dueDate, step);
  while (daysFromToday(dueDate) < 0) dueDate = addDays(dueDate, step);
  const i = chore.rotation.indexOf(chore.assignedTo);
  const assignedTo = chore.rotation.length ? chore.rotation[(i + 1) % chore.rotation.length] : chore.assignedTo;
  return { assignedTo, dueDate };
}

type ExpenseInput = { title: string; amount: number; receiptUrl: string | null; splitBetween: string[] };

type HouseStore = {
  currentUser: User | null;
  house: House | null;
  isAdmin: boolean;
  members: User[];
  chores: Chore[];
  expenses: Expense[];
  settlements: Settlement[];
  balances: Balance[]; // current user vs everyone they share money with

  signIn: (email: string, password: string) => User | null;
  signUp: (name: string, email: string, password: string) => string | null; // error message, or null if it worked
  signOut: () => void;
  resetDemo: () => void;
  setPayId: (payId: string) => void;
  createHouse: (name: string) => void;
  joinHouse: (code: string) => boolean;

  // Admin only
  addChore: (data: Omit<Chore, 'id' | 'houseId' | 'isDone' | 'lastDoneBy'>) => void;
  updateChore: (id: string, patch: Partial<Chore>) => void;
  deleteChore: (id: string) => void;
  removeMember: (userId: string) => void;
  makeAdmin: (userId: string) => void;
  newInviteCode: () => void;

  // Anyone
  completeChore: (id: string) => void;
  reopenChore: (id: string) => void;
  leaveHouse: () => void;
  addExpense: (data: ExpenseInput) => void;
  updateExpense: (id: string, patch: ExpenseInput) => void;
  deleteExpense: (id: string) => void;
  recordPayment: (toUser: string, amount: number) => void;
  confirmPayment: (settlementId: string) => void;
  rejectPayment: (settlementId: string) => void;

  memberName: (userId: string) => string;
  userById: (userId: string) => User | undefined;
  balancesOf: (userId: string) => Balance[];
};

const HouseContext = createContext<HouseStore | null>(null);

export function HouseProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [passwords, setPasswords] = useState(seedPasswords);
  const [users, setUsers] = useState(seedUsers);
  const [houses, setHouses] = useState(seedHouses);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [chores, setChores] = useState(seedChores);
  const [expenses, setExpenses] = useState(seedExpenses);
  const [settlements, setSettlements] = useState(seedSettlements);

  // Load whatever was saved last time (accounts, houses, who's logged in).
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const saved = JSON.parse(raw);
        setPasswords(saved.passwords);
        setUsers(saved.users);
        setHouses(saved.houses);
        setCurrentUserId(saved.currentUserId);
        setChores(saved.chores);
        setExpenses(saved.expenses);
        setSettlements(saved.settlements);
      })
      .catch(() => {}) // corrupt or missing data: start from the demo data
      .finally(() => setReady(true));
  }, []);

  // Save after every change.
  useEffect(() => {
    if (!ready) return;
    const data = { passwords, users, houses, currentUserId, chores, expenses, settlements };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => {});
  }, [ready, passwords, users, houses, currentUserId, chores, expenses, settlements]);

  const currentUser = users.find((u) => u.id === currentUserId) ?? null;
  const house = houses.find((h) => h.id === currentUser?.houseId) ?? null;

  const value = useMemo<HouseStore>(() => {
    const houseId = house?.id ?? '';
    const me = currentUser?.id ?? '';
    const isAdmin = !!house && house.adminId === me;
    const houseExpenses = expenses.filter((e) => e.houseId === houseId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const houseSettlements = settlements.filter((s) => s.houseId === houseId);
    const balancesOf = (userId: string) => balancesFor(userId, houseExpenses, houseSettlements);

    const updateHouse = (patch: Partial<House>) =>
      setHouses((list) => list.map((h) => (h.id === houseId ? { ...h, ...patch } : h)));

    const moveUserOut = (userId: string) => {
      if (!house) return;
      updateHouse({ members: house.members.filter((m) => m !== userId) });
      setUsers((list) => list.map((u) => (u.id === userId ? { ...u, houseId: null } : u)));
      // Take them out of every rotation. If it was their turn, it passes to the next person (or the admin).
      setChores((list) =>
        list.map((c) => {
          if (c.houseId !== houseId) return c;
          const rotation = c.rotation.filter((id) => id !== userId);
          if (c.assignedTo !== userId || c.isDone) return { ...c, rotation };
          const i = c.rotation.indexOf(userId);
          const next = rotation.length ? rotation[i % rotation.length] : house.adminId;
          return { ...c, rotation, assignedTo: next };
        }),
      );
    };

    return {
      currentUser,
      house,
      isAdmin,
      members: users.filter((u) => house?.members.includes(u.id)),
      chores: chores.filter((c) => c.houseId === houseId),
      expenses: houseExpenses,
      settlements: houseSettlements,
      balances: balancesOf(me),

      signIn: (email, password) => {
        const user = users.find((u) => u.email === email.trim().toLowerCase());
        if (!user || passwords[user.id] !== password) return null;
        setCurrentUserId(user.id);
        return user;
      },
      signUp: (name, email, password) => {
        const clean = email.trim().toLowerCase();
        if (users.some((u) => u.email === clean)) return 'There’s already an account with this email';
        const user: User = { id: newId('u'), name: name.trim(), email: clean, photoUrl: null, payId: null, houseId: null };
        setUsers((list) => [...list, user]);
        setPasswords((map) => ({ ...map, [user.id]: password }));
        setCurrentUserId(user.id);
        return null;
      },
      signOut: () => setCurrentUserId(null),
      resetDemo: () => {
        setPasswords(seedPasswords);
        setUsers(seedUsers);
        setHouses(seedHouses);
        setCurrentUserId(null);
        setChores(seedChores);
        setExpenses(seedExpenses);
        setSettlements(seedSettlements);
      },
      setPayId: (payId) => setUsers((list) => list.map((u) => (u.id === me ? { ...u, payId: payId.trim() || null } : u))),

      // Whoever creates the house becomes its admin.
      createHouse: (name) => {
        if (!currentUser) return;
        const created: House = { id: newId('h'), name: name.trim(), inviteCode: makeInviteCode(), adminId: me, members: [me] };
        setHouses((list) => [...list, created]);
        setUsers((list) => list.map((u) => (u.id === me ? { ...u, houseId: created.id } : u)));
      },
      joinHouse: (code) => {
        const target = houses.find((h) => h.inviteCode === code.trim().toUpperCase());
        if (!target || !currentUser) return false;
        setHouses((list) =>
          list.map((h) => (h.id === target.id && !h.members.includes(me) ? { ...h, members: [...h.members, me] } : h)),
        );
        setUsers((list) => list.map((u) => (u.id === me ? { ...u, houseId: target.id } : u)));
        return true;
      },

      addChore: (data) => {
        if (!isAdmin) return;
        setChores((list) => [...list, { ...data, id: newId('c'), houseId, isDone: false, lastDoneBy: null }]);
      },
      updateChore: (id, patch) => {
        if (!isAdmin) return;
        setChores((list) => list.map((c) => (c.id === id ? { ...c, ...patch } : c)));
      },
      deleteChore: (id) => {
        if (!isAdmin) return;
        setChores((list) => list.filter((c) => c.id !== id));
      },
      removeMember: (userId) => {
        if (!isAdmin || userId === me) return;
        moveUserOut(userId);
      },
      makeAdmin: (userId) => {
        if (!isAdmin || !house?.members.includes(userId)) return;
        updateHouse({ adminId: userId });
      },
      newInviteCode: () => {
        if (isAdmin) updateHouse({ inviteCode: makeInviteCode() });
      },

      // One-off chores tick off. Repeating chores pass to the next person in the rotation.
      completeChore: (id) =>
        setChores((list) =>
          list.map((c) => {
            if (c.id !== id) return c;
            if (c.repeat === 'none') return { ...c, isDone: true, lastDoneBy: c.assignedTo };
            return { ...c, ...nextTurn(c), lastDoneBy: c.assignedTo };
          }),
        ),
      reopenChore: (id) => setChores((list) => list.map((c) => (c.id === id ? { ...c, isDone: false } : c))),
      leaveHouse: () => {
        if (!currentUser || isAdmin) return;
        moveUserOut(me);
      },

      addExpense: (data) => {
        if (!currentUser || !house) return;
        setExpenses((list) => [{ ...data, id: newId('e'), houseId, paidBy: me, createdAt: new Date().toISOString() }, ...list]);
      },
      updateExpense: (id, patch) =>
        setExpenses((list) => list.map((e) => (e.id === id && e.paidBy === me ? { ...e, ...patch } : e))),
      deleteExpense: (id) => setExpenses((list) => list.filter((e) => !(e.id === id && e.paidBy === me))),

      // The app never moves money: the payer transfers via PayID, then the receiver confirms.
      recordPayment: (toUser, amount) =>
        setSettlements((list) => [
          ...list,
          { id: newId('s'), houseId, fromUser: me, toUser, amount, status: 'pending', createdAt: new Date().toISOString() },
        ]),
      confirmPayment: (settlementId) =>
        setSettlements((list) => list.map((s) => (s.id === settlementId && s.toUser === me ? { ...s, status: 'confirmed' } : s))),
      rejectPayment: (settlementId) =>
        setSettlements((list) => list.filter((s) => !(s.id === settlementId && (s.toUser === me || s.fromUser === me)))),

      memberName: (userId) => users.find((u) => u.id === userId)?.name ?? 'Former housemate',
      userById: (userId) => users.find((u) => u.id === userId),
      balancesOf,
    };
  }, [currentUser, house, users, houses, chores, expenses, settlements, passwords]);

  if (!ready) return null;

  return <HouseContext.Provider value={value}>{children}</HouseContext.Provider>;
}

export function useHouse() {
  const ctx = useContext(HouseContext);
  if (!ctx) throw new Error('useHouse must be used inside HouseProvider');
  return ctx;
}

export const firstName = (name: string) => name.split(' ')[0];
