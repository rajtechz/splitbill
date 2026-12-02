import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms of Service for using the SplitMate mobile application and SplitMate Pro.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-surface-card p-8 sm:p-12 border border-border-subtle shadow-xs">
        <span className="text-xs font-bold uppercase tracking-wider text-brand-primary">
          Legal
        </span>
        <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-ink-primary">
          Terms of Service
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Last Updated: December 2, 2026
        </p>

        <div className="mt-8 space-y-6 text-sm text-ink-secondary leading-relaxed">
          <section>
            <h2 className="text-lg font-bold text-ink-primary mb-2">
              1. Acceptance of Terms
            </h2>
            <p>
              By downloading or using the SplitMate mobile application or
              visiting this website, you agree to be bound by these Terms of
              Service.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-ink-primary mb-2">
              2. Service Description
            </h2>
            <p>
              SplitMate is an expense-tracking and bill-splitting tool that
              calculates shared balances among friends and groups. SplitMate is
              not a bank, wallet, or money transmitter; all peer-to-peer
              transfers occur directly between users via third-party UPI apps or
              offline methods.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-ink-primary mb-2">
              3. SplitMate Pro Subscriptions
            </h2>
            <p>
              SplitMate Pro is an optional paid upgrade (₹30/month or
              ₹299/year, including a 1-month free trial for eligible new users)
              providing Unlimited daily expenses, AI Receipt Scanner (OCR),
              Global Cross-Group Debt Simplification, Live Foreign Currency
              Conversion, and Excel/CSV/PDF exports. Subscriptions are billed
              via Razorpay or your device&apos;s app store and can be canceled
              prior to renewal.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-ink-primary mb-2">
              4. User Responsibilities
            </h2>
            <p>
              You are responsible for verifying expense amounts, split ratios,
              and UPI IDs before initiating any payment. Keep your account
              credentials, PIN, and biometric lock secure.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-ink-primary mb-2">
              5. Contact
            </h2>
            <p>
              Questions about these Terms can be sent to{" "}
              <a
                href="mailto:support@splitmate.app"
                className="font-semibold text-brand-primary underline"
              >
                support@splitmate.app
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

