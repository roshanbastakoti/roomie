// These types mirror the planned Firestore collections one-to-one,
// so the in-memory store can be swapped for Firestore without touching screens.

export type User = {
  id: string;
  name: string;
  email: string;
  photoUrl: string | null;
  payId: string | null; // phone or email housemates pay to from their banking app
  houseId: string | null;
};

export type House = {
  id: string;
  name: string;
  inviteCode: string;
  adminId: string; // the only member who can manage chores and housemates
  members: string[]; // user ids
};

export type Repeat = 'none' | 'weekly' | 'fortnightly';

export type Chore = {
  id: string;
  houseId: string;
  title: string;
  assignedTo: string; // whose turn it is
  isDone: boolean; // only used by one-off chores; repeating chores move to the next turn instead
  dueDate: string; // YYYY-MM-DD
  repeat: Repeat;
  rotation: string[]; // user ids in turn order (empty for one-off chores)
  lastDoneBy: string | null;
};

// A purchase someone made for the house, backed by a receipt photo.
// It only records who owes what; money moves between people as settlements.
export type Expense = {
  id: string;
  houseId: string;
  title: string;
  amount: number;
  receiptUrl: string | null; // local photo uri now, Firebase Storage url later
  paidBy: string; // user id
  splitBetween: string[]; // user ids who share the cost (usually includes the payer)
  createdAt: string; // ISO timestamp
};

// One housemate paying another back (via PayID / bank transfer, outside the app).
// It only counts once the person receiving the money confirms it arrived.
export type Settlement = {
  id: string;
  houseId: string;
  fromUser: string;
  toUser: string;
  amount: number;
  status: 'pending' | 'confirmed';
  createdAt: string;
};
