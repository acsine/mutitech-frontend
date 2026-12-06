import { z } from "zod";

export const walletSchema = z.object({
  user_id: z.string(),
  balance_xaf: z.number().int(),
  held_xaf: z.number().int(),
  debt_xaf: z.number().int(),
  suspended: z.boolean(),
  payout_destination: z.string().nullable(),
  commission_bps: z.number().int(),
  min_withdrawal_xaf: z.number().int(),
});

export const withdrawalSchema = z.object({
  id: z.string(),
  amount_xaf: z.number().int(),
  status: z.string(),
  destination: z.string(),
  created_at: z.string(),
});

export const walletTransactionSchema = z.object({
  id: z.string(),
  entry_type: z.string(),
  amount_xaf: z.number().int(),
  account_code: z.string(),
  reference: z.string(),
  description: z.string().nullable(),
  payment_id: z.string().nullable(),
  payout_id: z.string().nullable(),
  created_at: z.string(),
});

export type Wallet = z.infer<typeof walletSchema>;
export type Withdrawal = z.infer<typeof withdrawalSchema>;
export type WalletTransaction = z.infer<typeof walletTransactionSchema>;

const adminWithdrawalSchema = z.object({
  id: z.string(),
  wallet_user_id: z.string(),
  technician_display_name: z.string().nullable().optional(),
  technician_email: z.string().nullable().optional(),
  wallet_balance_xaf: z.number().int(),
  wallet_debt_xaf: z.number().int(),
  amount_xaf: z.number().int(),
  status: z.string(),
  destination: z.string(),
  provider_reference: z.string().nullable().optional(),
  created_at: z.string(),
});

export type AdminWithdrawal = z.infer<typeof adminWithdrawalSchema>;

export function parseWallet(payload: unknown): Wallet {
  return walletSchema.parse(payload);
}

export function parseWithdrawalList(payload: unknown): Withdrawal[] {
  return z.object({ items: z.array(withdrawalSchema) }).parse(payload).items;
}

export function parseWalletTransactions(payload: unknown): WalletTransaction[] {
  return z.object({ items: z.array(walletTransactionSchema) }).parse(payload).items;
}

export function parseAdminWithdrawals(payload: unknown): AdminWithdrawal[] {
  return z.object({ items: z.array(adminWithdrawalSchema) }).parse(payload).items;
}