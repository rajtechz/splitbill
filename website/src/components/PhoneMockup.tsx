"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Home,
  PlusCircle,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

type MockTab = "balances" | "split" | "analytics";

export function PhoneMockup() {
  const [activeTab, setActiveTab] = useState<MockTab>("balances");
  const [settledToast, setSettledToast] = useState(false);

  const handleSimulateUpi = () => {
    setSettledToast(true);
    setTimeout(() => setSettledToast(false), 2600);
  };

  return (
    <div className="relative mx-auto w-full max-w-[330px]">
      {/* Soft emerald aura behind phone */}
      <div
        aria-hidden="true"
        className="absolute -inset-6 rounded-[3rem] bg-gradient-to-tr from-brand-primary/20 via-brand-secondary/20 to-emerald-100/40 blur-2xl"
      />

      {/* Floating badge top-left */}
      <div className="hidden sm:flex absolute -left-12 top-16 z-20 items-center gap-2 rounded-2xl bg-surface-card px-3.5 py-2.5 shadow-xl shadow-brand-primary/10 border border-border-subtle animate-float-slow">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-primary-light text-brand-primary">
          <Sparkles className="w-4 h-4" />
        </span>
        <div className="leading-tight">
          <p className="text-[11px] font-semibold text-ink-primary">
            Smart Debt Simplify
          </p>
          <p className="text-[10px] text-ink-secondary">
            12 debts → 2 transfers
          </p>
        </div>
      </div>

      {/* Floating badge bottom-right */}
      <div className="hidden sm:flex absolute -right-10 bottom-24 z-20 items-center gap-2 rounded-2xl bg-surface-card px-3.5 py-2.5 shadow-xl shadow-brand-primary/10 border border-border-subtle">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-primary-light text-brand-primary">
          <ShieldCheck className="w-4 h-4" />
        </span>
        <div className="leading-tight">
          <p className="text-[11px] font-semibold text-ink-primary">
            0% UPI Fee
          </p>
          <p className="text-[10px] text-ink-secondary">
            GPay • PhonePe • Paytm
          </p>
        </div>
      </div>

      {/* Phone chassis */}
      <div className="relative z-10 rounded-[2.75rem] border-[7px] border-[#182522] dark:border-[#2E3F39] bg-surface-bg shadow-2xl shadow-brand-primary/20 overflow-hidden">
        {/* Top notch & status bar */}
        <div className="bg-brand-primary px-5 pt-3 pb-2 text-white">
          <div className="mx-auto mb-2.5 h-1.5 w-16 rounded-full bg-white/30" />
          <div className="flex items-center justify-between text-[11px] font-medium text-white/90">
            <span>SplitMate</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px]">
              INR ₹
            </span>
          </div>
        </div>

        {/* Screen Content */}
        <div className="min-h-[420px] bg-surface-bg p-4 flex flex-col justify-between">
          {activeTab === "balances" && (
            <div className="space-y-3.5">
              {/* Net Balance Card */}
              <div className="rounded-2xl bg-gradient-to-br from-brand-primary to-brand-primary-dark p-4 text-white shadow-md">
                <p className="text-[11px] font-medium text-white/75">
                  Overall Net Balance
                </p>
                <p className="mt-1 text-2xl font-bold tracking-tight">
                  +₹3,450.00
                </p>
                <div className="mt-3 flex items-center justify-between border-t border-white/15 pt-2.5 text-[11px]">
                  <span className="text-emerald-200">Owed to you: ₹4,200</span>
                  <span className="text-white/75">You owe: ₹750</span>
                </div>
              </div>

              {/* Group list */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold text-ink-primary">
                    Active Groups
                  </p>
                  <span className="text-[11px] font-medium text-brand-primary">
                    View all
                  </span>
                </div>

                <div className="space-y-2.5">
                  <div className="rounded-2xl bg-surface-card p-3 border border-border-subtle shadow-xs flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="h-9 w-9 rounded-xl bg-brand-primary-light text-brand-primary flex items-center justify-center font-bold text-xs">
                        GT
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-ink-primary">
                          Goa Trip 2026
                        </p>
                        <p className="text-[10px] text-ink-secondary">
                          5 members • Simplified
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-brand-primary">
                      +₹2,800
                    </span>
                  </div>

                  <div className="rounded-2xl bg-surface-card p-3 border border-border-subtle shadow-xs flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="h-9 w-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-xs">
                        F4
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-ink-primary">
                          Flat 402 Utilities
                        </p>
                        <p className="text-[10px] text-ink-secondary">
                          3 roommates • Monthly
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-rose-600 dark:text-rose-400">
                      -₹750
                    </span>
                  </div>
                </div>
              </div>

              {/* Instant UPI Settle Button */}
              <button
                type="button"
                onClick={handleSimulateUpi}
                className="w-full rounded-2xl bg-brand-secondary/15 hover:bg-brand-secondary/25 border border-brand-secondary/30 px-3.5 py-2.5 flex items-center justify-between transition-colors cursor-pointer"
              >
                <div className="text-left">
                  <p className="text-xs font-semibold text-brand-primary">
                    Settle ₹750 with Rohan
                  </p>
                  <p className="text-[10px] text-ink-secondary">
                    Tap for instant UPI deep-link
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-xl bg-brand-primary px-2.5 py-1.5 text-[11px] font-semibold text-white">
                  Pay <ArrowUpRight className="w-3 h-3" />
                </span>
              </button>

              {settledToast && (
                <div className="rounded-xl bg-ink-primary text-surface-bg px-3 py-2 text-[11px] flex items-center gap-2 shadow-lg">
                  <CheckCircle2 className="w-4 h-4 text-brand-secondary shrink-0" />
                  <span>Opening UPI app for ₹750.00...</span>
                </div>
              )}
            </div>
          )}

          {activeTab === "split" && (
            <div className="space-y-3.5">
              <div className="rounded-2xl bg-surface-card p-3.5 border border-border-subtle">
                <p className="text-[11px] text-ink-secondary">New Expense</p>
                <p className="text-base font-bold text-ink-primary mt-0.5">
                  Dinner at Thalassa
                </p>
                <p className="text-2xl font-bold text-brand-primary mt-1">
                  ₹3,600.00
                </p>
                <div className="mt-3 grid grid-cols-4 gap-1 rounded-xl bg-surface-muted p-1 text-[10px] font-semibold text-center">
                  <span className="rounded-lg bg-surface-card py-1 text-brand-primary shadow-xs">
                    Equal
                  </span>
                  <span className="py-1 text-ink-secondary">Exact</span>
                  <span className="py-1 text-ink-secondary">%</span>
                  <span className="py-1 text-ink-secondary">Shares</span>
                </div>
              </div>

              <div className="space-y-2">
                {[
                  { name: "You (Paid)", amount: "₹900.00", owe: "Gets ₹2,700" },
                  { name: "Aarav", amount: "₹900.00", owe: "Owes ₹900" },
                  { name: "Priya", amount: "₹900.00", owe: "Owes ₹900" },
                  { name: "Kabir", amount: "₹900.00", owe: "Owes ₹900" },
                ].map((person) => (
                  <div
                    key={person.name}
                    className="flex items-center justify-between rounded-xl bg-surface-card px-3 py-2.5 border border-border-subtle"
                  >
                    <div>
                      <p className="text-xs font-semibold text-ink-primary">
                        {person.name}
                      </p>
                      <p className="text-[10px] text-ink-secondary">
                        {person.owe}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-ink-primary">
                      {person.amount}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "analytics" && (
            <div className="space-y-3.5">
              <div className="rounded-2xl bg-surface-card p-3.5 border border-border-subtle">
                <p className="text-[11px] text-ink-secondary">
                  This Month&apos;s Group Spend
                </p>
                <p className="text-2xl font-bold text-ink-primary mt-0.5">
                  ₹18,450
                </p>
                <p className="text-[11px] text-brand-primary font-medium mt-1">
                  14 expenses across 3 groups
                </p>
              </div>

              <div className="rounded-2xl bg-surface-card p-3.5 border border-border-subtle space-y-3">
                <p className="text-xs font-semibold text-ink-primary">
                  Category Breakdown
                </p>
                {[
                  { label: "Food & Dining", pct: 44, amount: "₹8,120" },
                  { label: "Stay & Villa", pct: 32, amount: "₹5,900" },
                  { label: "Travel & Cabs", pct: 16, amount: "₹2,950" },
                  { label: "Groceries", pct: 8, amount: "₹1,480" },
                ].map((cat) => (
                  <div key={cat.label}>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="font-medium text-ink-primary">
                        {cat.label}
                      </span>
                      <span className="text-ink-secondary">
                        {cat.amount} ({cat.pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-surface-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-brand-primary"
                        style={{ width: `${cat.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Interactive Bottom App Tab Bar */}
          <div className="mt-4 grid grid-cols-3 rounded-2xl bg-surface-card border border-border-subtle p-1.5 shadow-sm">
            <button
              type="button"
              onClick={() => setActiveTab("balances")}
              className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                activeTab === "balances"
                  ? "bg-brand-primary-light text-brand-primary"
                  : "text-ink-secondary hover:text-ink-primary"
              }`}
            >
              <Home className="w-4 h-4" />
              Balances
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("split")}
              className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                activeTab === "split"
                  ? "bg-brand-primary-light text-brand-primary"
                  : "text-ink-secondary hover:text-ink-primary"
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              Split Bill
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("analytics")}
              className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                activeTab === "analytics"
                  ? "bg-brand-primary-light text-brand-primary"
                  : "text-ink-secondary hover:text-ink-primary"
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              Insights
            </button>
          </div>
        </div>
      </div>

      {/* Caption under phone */}
      <p className="mt-4 text-center text-xs text-ink-secondary flex items-center justify-center gap-1.5">
        <Users className="w-3.5 h-3.5 text-brand-primary" />
        Interactive preview — tap tabs inside the phone
      </p>
    </div>
  );
}

