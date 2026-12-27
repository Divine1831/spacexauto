"use client";

import { useMemo, useState } from "react";
import { formatUSD, financeEstimate } from "@/lib/format";
import { Calculator } from "lucide-react";

export default function FinancingCalculator({
  defaultPrice = 75000,
  compact = false,
}: {
  defaultPrice?: number;
  compact?: boolean;
}) {
  const [price, setPrice] = useState(defaultPrice);
  const [deposit, setDeposit] = useState(Math.round(defaultPrice * 0.2));
  const [term, setTerm] = useState(24);
  const [rate, setRate] = useState(12);
  const [fees, setFees] = useState(0);

  const result = useMemo(
    () => financeEstimate(price, deposit, term, rate, fees),
    [price, deposit, term, rate, fees]
  );

  const depositPct = price > 0 ? Math.round((deposit / price) * 100) : 0;

  const field =
    "w-full border border-white/15 bg-black/60 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-white/60";

  return (
    <div className={`border border-white/12 bg-[#0d0d0d] ${compact ? "p-5 md:p-6" : "p-6 md:p-10"}`}>
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center border border-white/15">
          <Calculator className="h-5 w-5 text-white/80" />
        </span>
        <div>
          <h3 className="font-display text-sm tracking-[0.2em]">FINANCING CALCULATOR</h3>
          <p className="mt-1 text-xs text-white/50">All figures in USD ($). Estimates only.</p>
        </div>
      </div>

      <div className={`mt-6 grid gap-4 ${compact ? "sm:grid-cols-2" : "md:grid-cols-3"}`}>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold tracking-[0.25em] text-white/50">VEHICLE PRICE ($)</span>
          <input type="number" min={0} value={price} onChange={(e) => setPrice(Number(e.target.value))} className={field} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold tracking-[0.25em] text-white/50">
            DEPOSIT ($) · {depositPct}%
          </span>
          <input type="number" min={0} value={deposit} onChange={(e) => setDeposit(Number(e.target.value))} className={field} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold tracking-[0.25em] text-white/50">REPAYMENT PERIOD</span>
          <select value={term} onChange={(e) => setTerm(Number(e.target.value))} className={field}>
            {[6, 12, 18, 24, 30, 36, 42, 48].map((m) => (
              <option key={m} value={m}>{m} months</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold tracking-[0.25em] text-white/50">INTEREST RATE (% / YEAR)</span>
          <input type="number" min={0} max={60} step={0.5} value={rate} onChange={(e) => setRate(Number(e.target.value))} className={field} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold tracking-[0.25em] text-white/50">FEES ($, IF ANY)</span>
          <input type="number" min={0} value={fees} onChange={(e) => setFees(Number(e.target.value))} className={field} />
        </label>
        <div className="flex items-end">
          <input
            type="range" min={0} max={price} step={500} value={Math.min(deposit, price)}
            onChange={(e) => setDeposit(Number(e.target.value))}
            className="w-full accent-white" aria-label="Deposit slider"
          />
        </div>
      </div>

      <div className={`mt-6 grid gap-px border border-white/12 bg-white/10 ${compact ? "grid-cols-2" : "grid-cols-2 md:grid-cols-4"}`}>
        {[
          { label: "REMAINING BALANCE", value: formatUSD(result.balance) },
          { label: "EST. MONTHLY", value: `${formatUSD(result.monthly)}`, highlight: true },
          { label: "TOTAL REPAYMENT", value: formatUSD(result.total + deposit) },
          { label: "TOTAL INTEREST", value: formatUSD(result.totalInterest) },
        ].map((s) => (
          <div key={s.label} className={`bg-[#0a0a0a] p-4 md:p-5 ${s.highlight ? "bg-white !text-black" : ""}`}>
            <p className={`text-[9px] font-semibold tracking-[0.22em] ${s.highlight ? "text-black/60" : "text-white/45"}`}>{s.label}</p>
            <p className={`mt-1.5 text-lg font-bold md:text-xl ${s.highlight ? "text-black" : "text-white"}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-white/40">
        Estimates only and clearly labelled as such. Final terms — including rate, fees, deposit and
        eligibility — depend on verification and an approved written agreement. SPACEX Auto does not
        advertise guaranteed returns or investment products.
      </p>
    </div>
  );
}
