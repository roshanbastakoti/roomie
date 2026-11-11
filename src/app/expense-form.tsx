import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { ChipRow, FieldLabel, FormSheet } from '../components/form-sheet';
import { ReceiptPicker } from '../components/receipt-picker';
import { AppText, Card, Chip, Field } from '../components/ui';
import { formatCents } from '../store/dates';
import { firstName, useHouse } from '../store/house-store';
import { leftoverCents, shareCents } from '../store/money';
import { colors, font } from '../theme';

// Add a purchase (or edit one you paid for). A receipt photo is required, and the cost is split
// equally between the people ticked under "Split with" — everyone in the house by default.
export default function ExpenseFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { expenses, members, currentUser, addExpense, updateExpense, deleteExpense } = useHouse();
  const existing = expenses.find((e) => e.id === id);

  const [receiptUrl, setReceiptUrl] = useState<string | null>(existing?.receiptUrl ?? null);
  const [title, setTitle] = useState(existing?.title ?? '');
  const [amount, setAmount] = useState(existing ? existing.amount.toFixed(2) : '');
  const [splitBetween, setSplitBetween] = useState<string[]>(existing?.splitBetween ?? members.map((m) => m.id));
  const [errors, setErrors] = useState<{ receipt?: string; title?: string; amount?: string; split?: string }>({});

  const value = Number(amount.replace(',', '.'));
  const payerId = existing?.paidBy ?? currentUser?.id ?? '';
  const nameOf = (uid: string) => (uid === currentUser?.id ? 'Me' : firstName(members.find((m) => m.id === uid)?.name ?? ''));
  const draft = { amount: value > 0 ? value : 0, splitBetween };
  const share = splitBetween.length ? shareCents(draft) : 0;
  const leftover = splitBetween.length ? leftoverCents(draft) : 0;
  const others = splitBetween.filter((uid) => uid !== payerId);

  const toggle = (uid: string) => {
    setSplitBetween((list) => (list.includes(uid) ? list.filter((x) => x !== uid) : [...list, uid]));
    setErrors((e) => ({ ...e, split: undefined }));
  };

  const onSave = () => {
    const next = {
      receipt: receiptUrl || existing ? undefined : 'Attach a photo of the receipt',
      title: title.trim() ? undefined : 'What did you buy?',
      amount: value > 0 ? undefined : 'Enter the amount you paid',
      split: splitBetween.length ? undefined : 'Pick at least one person',
    };
    setErrors(next);
    if (next.receipt || next.title || next.amount || next.split) return;
    const data = { title: title.trim(), amount: Math.round(value * 100) / 100, receiptUrl, splitBetween };
    if (existing) updateExpense(existing.id, data);
    else addExpense(data);
    router.back();
  };

  return (
    <FormSheet
      title={existing ? 'Edit purchase' : 'New purchase'}
      saveLabel={existing ? 'Save changes' : 'Add and split'}
      onSave={onSave}
      onDelete={existing ? () => deleteExpense(existing.id) : undefined}
      afterDelete={() => router.dismissTo('/expenses')} // also leave the detail screen underneath
      deleteWhat="purchase"
    >
      <ReceiptPicker
        uri={receiptUrl}
        onChange={(uri) => {
          setReceiptUrl(uri);
          setErrors((e) => ({ ...e, receipt: undefined }));
        }}
        error={errors.receipt}
      />

      <Field label="What did you buy?" value={title} onChangeText={setTitle} placeholder="e.g. Woolies groceries" error={errors.title} />
      <Field
        label="Amount paid (AUD)"
        value={amount}
        onChangeText={setAmount}
        placeholder="0.00"
        keyboardType="decimal-pad"
        error={errors.amount}
      />

      <FieldLabel>Split with</FieldLabel>
      <ChipRow>
        {members.map((m) => (
          <Chip key={m.id} label={nameOf(m.id)} selected={splitBetween.includes(m.id)} onPress={() => toggle(m.id)} />
        ))}
      </ChipRow>

      <Card style={{ backgroundColor: colors.sand, borderColor: colors.sand }}>
        {errors.split ? (
          <AppText variant="caption" style={{ color: colors.danger }}>
            {errors.split}
          </AppText>
        ) : share && others.length ? (
          <>
            <AppText variant="caption">Split {splitBetween.length} ways</AppText>
            <AppText style={{ fontFamily: font.bold, fontSize: 22, color: colors.ink, marginVertical: 2 }}>
              {formatCents(share)} each
            </AppText>
            <AppText variant="caption">
              {others.map(nameOf).join(', ')} will owe {payerId === currentUser?.id ? 'you' : nameOf(payerId)} {formatCents(share)}
              {others.length > 1 ? ' each' : ''}.{leftover ? ` You cover the extra ${leftover}c.` : ''}
            </AppText>
          </>
        ) : (
          <AppText variant="caption">
            {value > 0 ? 'Only you are ticked, so nobody owes anything.' : 'Enter the amount to see what everyone owes.'}
          </AppText>
        )}
      </Card>
    </FormSheet>
  );
}
