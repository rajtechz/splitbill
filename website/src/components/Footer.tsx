import Image from "next/image";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border-subtle bg-surface-card">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5 mb-4">
              <Image
                src="/app-icon.png"
                alt="SplitMate"
                width={36}
                height={36}
                className="rounded-xl"
              />
              <span className="text-lg font-bold tracking-tight text-ink-primary">
                Split<span className="text-brand-primary">Mate</span>
              </span>
            </Link>
            <p className="max-w-sm text-sm text-ink-secondary leading-relaxed">
              The effortless mobile app to split bills with friends, simplify
              group debts, and settle balances instantly with zero-fee UPI.
            </p>
            <p className="mt-4 text-xs text-ink-muted">
              Available for Android & iOS • Built for Trips, Roommates & Friends
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-primary mb-4">
              App & Features
            </h3>
            <ul className="space-y-2.5 text-sm text-ink-secondary">
              <li>
                <Link
                  href="/#features"
                  className="hover:text-brand-primary transition-colors"
                >
                  Smart Split Modes
                </Link>
              </li>
              <li>
                <Link
                  href="/#how-it-works"
                  className="hover:text-brand-primary transition-colors"
                >
                  Debt Simplification
                </Link>
              </li>
              <li>
                <Link
                  href="/#demo"
                  className="hover:text-brand-primary transition-colors"
                >
                  Interactive Calculator
                </Link>
              </li>
              <li>
                <Link
                  href="/#pricing"
                  className="hover:text-brand-primary transition-colors"
                >
                  SplitMate Pro
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-primary mb-4">
              Trust & Legal
            </h3>
            <ul className="space-y-2.5 text-sm text-ink-secondary">
              <li>
                <Link
                  href="/privacy"
                  className="hover:text-brand-primary transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="hover:text-brand-primary transition-colors"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link
                  href="/delete-account"
                  className="hover:text-brand-primary transition-colors"
                >
                  Account & Data Deletion
                </Link>
              </li>
              <li>
                <a
                  href="mailto:support@splitmate.app"
                  className="hover:text-brand-primary transition-colors"
                >
                  support@splitmate.app
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-border-subtle pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-muted">
          <p>© {new Date().getFullYear()} SplitMate. All rights reserved.</p>
          <p>Zero-fee UPI settlements • Encrypted cloud sync</p>
        </div>
      </div>
    </footer>
  );
}

