/** USD-only formatting helpers. Prices shown to customers use USD formatting. */

export function formatUSD(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "$0";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "0";
  return new Intl.NumberFormat("en-US").format(value);
}

export function formatMileage(km: number | null | undefined): string {
  if (km === null || km === undefined) return "—";
  if (km === 0) return "Brand new";
  return `${formatNumber(km)} km`;
}

export function parseUSD(input: string): number {
  const cleaned = input.replace(/[^0-9.]/g, "");
  const n = Math.round(Number(cleaned));
  return Number.isFinite(n) ? n : 0;
}

export function timeAgo(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/** Loan amortisation estimate. rate is annual % */
export function financeEstimate(
  priceUsd: number,
  depositUsd: number,
  termMonths: number,
  annualRatePct: number,
  feesUsd = 0
): { balance: number; monthly: number; total: number; totalInterest: number } {
  const balance = Math.max(0, priceUsd - depositUsd) + feesUsd;
  if (balance <= 0 || termMonths <= 0)
    return { balance: 0, monthly: 0, total: 0, totalInterest: 0 };
  const r = annualRatePct / 100 / 12;
  let monthly: number;
  if (r <= 0) {
    monthly = balance / termMonths;
  } else {
    monthly = (balance * r * Math.pow(1 + r, termMonths)) / (Math.pow(1 + r, termMonths) - 1);
  }
  const total = monthly * termMonths;
  return {
    balance: Math.round(balance),
    monthly: Math.round(monthly),
    total: Math.round(total),
    totalInterest: Math.round(total - balance),
  };
}
