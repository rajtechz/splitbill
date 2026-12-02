"use client";

import { useState } from "react";
import { Check, Smartphone, X } from "lucide-react";

interface DownloadBadgesProps {
  variant?: "dark" | "light";
  size?: "md" | "lg";
}

export function DownloadBadges({
  variant = "dark",
  size = "md",
}: DownloadBadgesProps) {
  const [selectedStore, setSelectedStore] = useState<"android" | "ios" | null>(
    null
  );

  const isDark = variant === "dark";
  const padding = size === "lg" ? "px-5 py-3.5" : "px-4 py-2.5";

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setSelectedStore("android")}
          className={`group inline-flex items-center gap-3 rounded-2xl border transition-all duration-200 cursor-pointer ${padding} ${
            isDark
              ? "bg-ink-primary text-surface-bg border-ink-primary hover:bg-brand-primary hover:text-white hover:border-brand-primary shadow-lg shadow-brand-primary/15"
              : "bg-white text-[#182522] border-white hover:bg-emerald-50 shadow-lg shadow-black/15"
          }`}
        >
          <svg
            className="w-6 h-6 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M3.609 1.814L13.792 12 3.61 22.186a1.75 1.75 0 0 1-.61-1.34V3.154c0-.517.224-.997.609-1.34z"
              fill="#32BBFF"
            />
            <path
              d="M17.211 8.581L13.792 12l3.419 3.419 3.861-2.194c.79-.45.79-1.999 0-2.449l-3.861-2.195z"
              fill="#FFCE00"
            />
            <path
              d="M3.609 22.186L13.792 12l3.419 3.419-12.307 6.993c-.467.266-.97.202-1.295-.226z"
              fill="#F14336"
            />
            <path
              d="M17.211 8.581L4.904 1.588c-.325-.428-.828-.492-1.295-.226L13.792 12l3.419-3.419z"
              fill="#00F076"
            />
          </svg>
          <div className="text-left leading-tight">
            <span
              className={`block text-[10px] uppercase tracking-wider font-medium ${
                isDark
                  ? "text-surface-bg/75 group-hover:text-white/80"
                  : "text-[#62706C]"
              }`}
            >
              Get it on
            </span>
            <span className="block text-sm font-semibold">Google Play</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSelectedStore("ios")}
          className={`group inline-flex items-center gap-3 rounded-2xl border transition-all duration-200 cursor-pointer ${padding} ${
            isDark
              ? "bg-surface-card text-ink-primary border-border-subtle hover:border-brand-primary hover:bg-brand-primary-light/40 shadow-sm"
              : "bg-brand-primary-dark/60 text-white border-white/25 hover:bg-brand-primary-dark backdrop-blur-sm"
          }`}
        >
          <svg
            className="w-6 h-6 shrink-0 fill-current"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.64-.78 1.08-1.86.96-2.94-.93.04-2.06.62-2.72 1.4-.58.68-1.1 1.78-.96 2.84 1.04.08 2.08-.52 2.72-1.3z" />
          </svg>
          <div className="text-left leading-tight">
            <span
              className={`block text-[10px] uppercase tracking-wider font-medium ${
                isDark ? "text-ink-secondary" : "text-white/75"
              }`}
            >
              Download on the
            </span>
            <span className="block text-sm font-semibold">App Store</span>
          </div>
        </button>
      </div>

      {selectedStore && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="store-dialog-title"
          onClick={() => setSelectedStore(null)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl bg-surface-card p-6 sm:p-8 shadow-2xl border border-border-subtle text-ink-primary"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedStore(null)}
              aria-label="Close download modal"
              className="absolute top-4 right-4 rounded-full p-2 text-ink-secondary hover:bg-surface-muted transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-12 h-12 rounded-2xl bg-brand-primary-light text-brand-primary flex items-center justify-center mb-4">
              <Smartphone className="w-6 h-6" />
            </div>

            <h3
              id="store-dialog-title"
              className="text-xl font-bold text-ink-primary mb-2"
            >
              {selectedStore === "android"
                ? "SplitMate for Android"
                : "SplitMate for iOS"}
            </h3>
            <p className="text-sm text-ink-secondary leading-relaxed mb-5">
              {selectedStore === "android"
                ? "SplitMate is built natively for Android (Android 10+) with instant UPI deep-links for Google Pay, PhonePe, Paytm, and BHIM."
                : "SplitMate is built natively for iPhone (iOS 15+) with encrypted cloud sync, real-time group balances, and multi-currency trip splitting."}
            </p>

            <ul className="space-y-2.5 text-sm text-ink-primary mb-6">
              <li className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-brand-primary-light text-brand-primary flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" />
                </span>
                Free to download — no credit card required
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-brand-primary-light text-brand-primary flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" />
                </span>
                Zero-fee peer-to-peer UPI settlements
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-brand-primary-light text-brand-primary flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" />
                </span>
                Works offline & syncs automatically
              </li>
            </ul>

            <div className="rounded-2xl bg-surface-bg border border-border-subtle p-4 text-xs text-ink-secondary">
              <span className="font-semibold text-ink-primary block mb-1">
                Store Release Status
              </span>
              {selectedStore === "android"
                ? "Preparing for Google Play Store rollout (com.splitmate.app). Replace this modal action with your live Play Store URL once published."
                : "Preparing for Apple App Store rollout. Replace this modal action with your live App Store URL once published."}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

