import type { PaymentRecord } from "./types";

export type ManualRefundEntry = {
  raw: string;
  amount_kobo: number;
  created_at: string;
  reason: string;
};

const PREFIX = "manual_refund|";

export function formatRefundEvent(
  amountKobo: number,
  reason: string,
  isoDate = new Date().toISOString()
): string {
  const safeReason = reason.replace(/\|/g, "/").trim().slice(0, 140);
  return `${PREFIX}${Math.max(0, Math.round(amountKobo))}|${isoDate}|${safeReason}`;
}

export function parseManualRefunds(
  rawEventIds?: string[] | null
): ManualRefundEntry[] {
  if (!Array.isArray(rawEventIds)) return [];
  const entries: ManualRefundEntry[] = [];
  for (const raw of rawEventIds) {
    if (typeof raw !== "string" || !raw.startsWith(PREFIX)) continue;
    const parts = raw.slice(PREFIX.length).split("|");
    const amountKobo = Number(parts[0]);
    if (!Number.isFinite(amountKobo) || amountKobo <= 0) continue;
    entries.push({
      raw,
      amount_kobo: Math.round(amountKobo),
      created_at: parts[1] || "",
      reason: parts.slice(2).join(" ") || "Manual bank refund",
    });
  }
  return entries;
}

export function getPaymentRefundTotal(p: PaymentRecord): number {
  const logged = parseManualRefunds(p.raw_event_ids).reduce(
    (sum, r) => sum + r.amount_kobo,
    0
  );
  // If marked refunded via webhook without a manual log entry, count full amount
  if (logged === 0 && p.status === "refunded") {
    return p.amount_kobo;
  }
  return Math.min(p.amount_kobo, logged);
}

export function getPaymentTotals(payments: PaymentRecord[]) {
  let grossCollectedKobo = 0;
  let totalRefundedKobo = 0;
  let totalPendingKobo = 0;
  let refundCount = 0;

  for (const p of payments) {
    if (p.status === "succeeded" || p.status === "refunded") {
      grossCollectedKobo += p.amount_kobo;
    } else if (p.status === "pending") {
      totalPendingKobo += p.amount_kobo;
    }

    const refunded = getPaymentRefundTotal(p);
    if (refunded > 0) {
      totalRefundedKobo += refunded;
      const loggedEntries = parseManualRefunds(p.raw_event_ids).length;
      refundCount += loggedEntries > 0 ? loggedEntries : 1;
    }
  }

  return {
    grossCollectedKobo,
    totalRefundedKobo,
    netCollectedKobo: Math.max(0, grossCollectedKobo - totalRefundedKobo),
    totalPendingKobo,
    refundCount,
  };
}
