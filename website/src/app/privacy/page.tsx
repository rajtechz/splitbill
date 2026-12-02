import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How SplitMate collects, uses, and protects your contacts, camera, location, and expense data.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-surface-card p-8 sm:p-12 border border-border-subtle shadow-xs">
        <span className="text-xs font-bold uppercase tracking-wider text-brand-primary">
          Legal & Play Store Compliance
        </span>
        <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-ink-primary">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Effective Date: December 2, 2026 • Package ID:{" "}
          <code className="rounded bg-surface-muted px-1.5 py-0.5 text-xs">
            com.splitmate.app
          </code>
        </p>

        <div className="mt-8 space-y-6 text-sm text-ink-secondary leading-relaxed">
          <section>
            <h2 className="text-lg font-bold text-ink-primary mb-2">
              1. Overview
            </h2>
            <p>
              SplitMate (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or
              &ldquo;us&rdquo;) respects your privacy. This Privacy Policy
              explains what information the SplitMate mobile application and
              website collect, why we collect it, and how you can manage or
              delete your data at any time.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-ink-primary mb-2">
              2. Information & Permissions We Use
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong className="text-ink-primary">Account Details:</strong>{" "}
                Your name, email address, phone number (verified via OTP), and
                optional UPI ID so friends can identify and settle balances with
                you.
              </li>
              <li>
                <strong className="text-ink-primary">Contacts:</strong> Used
                strictly when you choose to add friends or group members from
                your address book. We never sell or share your contacts with
                third-party ad networks.
              </li>
              <li>
                <strong className="text-ink-primary">Camera & Storage:</strong>{" "}
                Used only when you capture or upload receipt photos, profile
                avatars, or UPI settlement proofs. Uploaded media is stored
                securely via Cloudinary CDN.
              </li>
              <li>
                <strong className="text-ink-primary">Location:</strong>{" "}
                Optional, used only to help suggest local currency or tag trip
                expenses when enabled by you.
              </li>
              <li>
                <strong className="text-ink-primary">
                  Push Notifications:
                </strong>{" "}
                Powered by Firebase Cloud Messaging (FCM) to alert you when
                someone adds an expense or records a settlement.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-ink-primary mb-2">
              3. Payments & UPI
            </h2>
            <p>
              Friend-to-friend settlements use standard NPCI UPI deep links (
              <code className="rounded bg-surface-muted px-1.5 py-0.5 text-xs">
                upi://pay
              </code>
              ) that open your installed UPI app directly. SplitMate does not
              process, hold, or store your bank credentials or UPI PIN. Optional
              SplitMate Pro subscriptions are processed securely via Razorpay.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-ink-primary mb-2">
              4. Data Retention & Account Deletion
            </h2>
            <p>
              You may permanently delete your account and associated personal
              data directly inside the SplitMate app (Profile → Delete Account)
              or by visiting our{" "}
              <Link
                href="/delete-account"
                className="font-semibold text-brand-primary underline"
              >
                Account & Data Deletion page
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-ink-primary mb-2">
              5. Contact Us
            </h2>
            <p>
              If you have privacy questions, contact us at{" "}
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

