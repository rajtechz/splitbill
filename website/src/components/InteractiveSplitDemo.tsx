"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator, Users } from "lucide-react";

type DemoMode = "equal" | "percentage" | "shares";

const CURRENCIES = [
  { code: "INR", symbol: "₹", decimals: 2 },
  { code: "USD", symbol: "$", decimals: 2 },
  { code: "EUR", symbol: "€", decimals: 2 },
  { code: "GBP", symbol: "£", decimals: 2 },
  { code: "AED", symbol: "AED ", decimals: 2 },
  { code: "JPY", symbol: "¥", decimals: 0 },
] as const;

const PARTICIPANTS = [
  { id: "you", name: "You (Payer)", defaultPct: 40, defaultShares: 2 },
  { id: "aarav", name: "Aarav", defaultPct: 25, defaultShares: 1 },
  { id: "priya", name: "Priya", defaultPct: 20, defaultShares: 1 },
  { id: "kabir", name: "Kabir", defaultPct: 15, defaultShares: 1 },
];

export function InteractiveSplitDemo() {
  const [amountInput, setAmountInput] = useState("2400");
  const [currencyCode, setCurrencyCode] =
    useState<(typeof CURRENCIES)[number]["code"]>("INR");
  const [mode, setMode] = useState<DemoMode>("equal");
  const [peopleCount, setPeopleCount] = useState(4);

  const currency =
    CURRENCIES.find((c) => c.code === currencyCode) || CURRENCIES[0];

  const activeParticipants = PARTICIPANTS.slice(0, peopleCount);

  const sharesResult = useMemo(() => {
    const raw = parseFloat(amountInput);
    const total = Number.isFinite(raw) && raw > 0 ? raw : 0;
    const factor = currency.decimals === 0 ? 1 : 100;
    const totalMinor = Math.round(total * factor);

    if (activeParticipants.length === 0) return [];

    let weights: number[] = [];
    if (mode === "equal") {
      weights = activeParticipants.map(() => 1);
    } else if (mode === "percentage") {
      weights = activeParticipants.map((p) => p.defaultPct);
    } else {
      weights = activeParticipants.map((p) => p.defaultShares);
    }

    const weightSum = weights.reduce((a, b) => a + b, 0) || 1;
    const baseMinors = weights.map((w) =>
      Math.floor((totalMinor * w) / weightSum)
    );
    let remainder = totalMinor - baseMinors.reduce((a, b) => a + b, 0);
    let idx = 0;
    while (remainder > 0) {
      baseMinors[idx % baseMinors.length] += 1;
      remainder -= 1;
      idx += 1;
    }

    return activeParticipants.map((person, i) => ({
      ...person,
      weightLabel:
        mode === "equal"
          ? `${Math.round(100 / activeParticipants.length)}%`
          : mode === "percentage"
          ? `${Math.round((weights[i] / weightSum) * 100)}%`
          : `${person.defaultShares} ${
              person.defaultShares === 1 ? "share" : "shares"
            }`,
      formattedAmount: `${currency.symbol}${(baseMinors[i] / factor).toFixed(
        currency.decimals
      )}`,
    }));
  }, [amountInput, currency, mode, activeParticipants]);

  return (
    <div className="rounded-3xl bg-surface-card border border-border-subtle shadow-xl shadow-brand-primary/5 p-6 sm:p-8">
      <div className="flex flex-col lg:flex-row gap-8 items-stretch">
        {/* Left Controls */}
        <div className="flex-1 space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-brand-primary-light px-3 py-1 text-xs font-semibold text-brand-primary">
            <Calculator className="w-3.5 h-3.5" />
            Live Split Engine Preview
          </div>

          <h3 className="text-2xl font-bold text-ink-primary">
            Test SplitMate&apos;s Zero-Remainder Math
          </h3>
          <p className="text-sm text-ink-secondary leading-relaxed">
            Our mobile engine converts every expense into minor units
            (paise/cents) so odd totals never lose a penny.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="demo-amount"
                className="block text-xs font-semibold text-ink-primary mb-1.5"
              >
                Bill Amount
              </label>
              <div className="flex rounded-xl border border-border-subtle bg-surface-bg focus-within:border-brand-primary focus-within:ring-2 focus-within:ring-brand-primary/15 overflow-hidden">
                <select
                  aria-label="Currency"
                  value={currencyCode}
                  onChange={(e) =>
                    setCurrencyCode(
                      e.target.value as (typeof CURRENCIES)[number]["code"]
                    )
                  }
                  className="bg-surface-muted px-3 py-2.5 text-sm font-semibold text-ink-primary border-r border-border-subtle focus:outline-none cursor-pointer"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} ({c.symbol.trim()})
                    </option>
                  ))}
                </select>
                <input
                  id="demo-amount"
                  type="number"
                  min="0"
                  step="any"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="w-full bg-transparent px-3.5 py-2.5 text-base font-bold text-ink-primary focus:outline-none"
                  placeholder="2400"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="demo-people"
                className="block text-xs font-semibold text-ink-primary mb-1.5"
              >
                Group Size ({peopleCount} people)
              </label>
              <div className="flex items-center gap-2 h-[46px] rounded-xl border border-border-subtle bg-surface-bg px-3">
                <Users className="w-4 h-4 text-brand-primary shrink-0" />
                <input
                  id="demo-people"
                  type="range"
                  min={2}
                  max={4}
                  value={peopleCount}
                  onChange={(e) => setPeopleCount(Number(e.target.value))}
                  className="w-full accent-brand-primary cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-ink-primary mb-1.5">
              Split Method
            </span>
            <div className="grid grid-cols-3 gap-2 rounded-2xl bg-surface-muted p-1.5">
              {(
                [
                  { id: "equal", label: "Equal" },
                  { id: "percentage", label: "Percentage %" },
                  { id: "shares", label: "By Shares" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMode(tab.id)}
                  className={`rounded-xl py-2 text-xs font-semibold transition-all cursor-pointer ${
                    mode === tab.id
                      ? "bg-surface-card text-brand-primary shadow-sm"
                      : "text-ink-secondary hover:text-ink-primary"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Live Output */}
        <div className="flex-1 rounded-2xl bg-surface-bg border border-border-subtle p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Calculated Breakdown
              </span>
              <span className="rounded-full bg-brand-primary-light px-2.5 py-0.5 text-[11px] font-semibold text-brand-primary">
                100% Balanced
              </span>
            </div>

            <div className="space-y-2.5">
              {sharesResult.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl bg-surface-card px-4 py-3 border border-border-subtle shadow-2xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-brand-primary-light text-brand-primary flex items-center justify-center text-xs font-bold">
                      {item.name.slice(0, 1)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-ink-primary">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-ink-secondary">
                        Weight: {item.weightLabel}
                      </p>
                    </div>
                  </div>
                  <span className="text-base font-bold text-brand-primary">
                    {item.formattedAmount}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-border-subtle flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <p className="text-xs text-ink-secondary">
              Want receipt scanning, debt simplification & 1-tap UPI settle?
            </p>
            <Link
              href="/#download"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-primary hover:text-brand-primary-dark shrink-0"
            >
              Get the Mobile App <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

