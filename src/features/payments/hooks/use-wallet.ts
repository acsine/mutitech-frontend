"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import {
  parseAdminWithdrawals,
  parseWallet,
  parseWalletTransactions,
  parseWithdrawalList,
  type Withdrawal,
} from "@/features/payments/schemas/wallet";

const walletKeys = {
  all: ["wallet"] as const,
  summary: () => [...walletKeys.all, "summary"] as const,
  withdrawals: () => [...walletKeys.all, "withdrawals"] as const,
  transactions: () => [...walletKeys.all, "transactions"] as const,
  adminWithdrawals: (status: string) =>
    [...walletKeys.all, "admin", "withdrawals", status] as const,
};

export function useWalletQuery() {
  return useQuery({
    queryKey: walletKeys.summary(),
    queryFn: async () => parseWallet(await apiFetch<unknown>("/api/v1/wallet")),
  });
}

export function useMyWithdrawalsQuery() {
  return useQuery({
    queryKey: walletKeys.withdrawals(),
    queryFn: async () =>
      parseWithdrawalList(await apiFetch<unknown>("/api/v1/wallet/withdrawals")),
  });
}

export function useWalletTransactionsQuery() {
  return useQuery({
    queryKey: walletKeys.transactions(),
    queryFn: async () =>
      parseWalletTransactions(await apiFetch<unknown>("/api/v1/wallet/transactions")),
  });
}

export function useRequestWithdrawalMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: { amount_xaf: number; destination: string }) => {
      const idempotencyKey = crypto.randomUUID();
      return apiFetch<Withdrawal>("/api/v1/wallet/withdrawals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        idempotencyKey,
      });
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: walletKeys.all });
    },
  });
}

export function useAdminWithdrawalsQuery(status = "pending_approval") {
  return useQuery({
    queryKey: walletKeys.adminWithdrawals(status),
    queryFn: async () =>
      parseAdminWithdrawals(
        await apiFetch<unknown>(
          `/api/v1/admin/wallet/withdrawals?status=${encodeURIComponent(status)}`,
        ),
      ),
  });
}

export function useAdminWithdrawalDecisionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { payoutId: string; decision: "approve" | "reject" }) => {
      const path =
        input.decision === "approve"
          ? `/api/v1/admin/wallet/withdrawals/${input.payoutId}/approve`
          : `/api/v1/admin/wallet/withdrawals/${input.payoutId}/reject`;
      return apiFetch<unknown>(path, { method: "POST" });
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: walletKeys.all });
    },
  });
}

export function formatXaf(amount: number): string {
  return new Intl.NumberFormat("fr-CM", {
    style: "currency",
    currency: "XAF",
    maximumFractionDigits: 0,
  }).format(amount);
}