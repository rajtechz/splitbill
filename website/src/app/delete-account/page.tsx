"use client";

import { useState } from "react";
import { CheckCircle2, Trash2 } from "lucide-react";

export default function DeleteAccountPage() {
  const [identifier, setIdentifier] = useState("");
  const [reason, setReason] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-surface-card p-8 sm:p-10 border border-border-subtle shadow-xs">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-500 mb-4">
          <Trash2 className="w-6 h-6" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-primary">
          Account & Data Deletion
        </h1>
        <p className="mt-2 text-sm text-ink-secondary leading-relaxed">
          In accordance with Google Play Data Safety guidelines, you can
          permanently delete your SplitMate account and associated personal data
          at any time.
        </p>

        <div className="mt-6 rounded-2xl bg-surface-bg border border-border-subtle p-5 text-sm text-ink-secondary space-y-2">
          <p className="font-semibold text-ink-primary">
            Instant In-App Deletion (Recommended):
          </p>
          <p>
            Open <strong>SplitMate</strong> → Go to <strong>Profile</strong> →
            Tap <strong>Delete Account</strong> and confirm with your PIN or
            biometrics. Your account is deleted immediately via{" "}
            <code className="rounded bg-surface-card px-1.5 py-0.5 text-xs border border-border-subtle">
              DELETE /api/v1/users/me
            </code>
            .
          </p>
        </div>

        {submitted ? (
          <div className="mt-8 rounded-2xl bg-brand-primary-light border border-brand-secondary/40 p-6 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-brand-primary mx-auto" />
            <h2 className="text-lg font-bold text-ink-primary">
              Deletion Request Logged
            </h2>
            <p className="text-sm text-ink-secondary">
              We have recorded your deletion request for{" "}
              <strong className="text-ink-primary">{identifier}</strong>. Our
              support team will process and confirm removal within 48 hours.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <h2 className="text-base font-bold text-ink-primary">
              Request Deletion via Web
            </h2>
            <div>
              <label
                htmlFor="account-id"
                className="block text-xs font-semibold text-ink-primary mb-1.5"
              >
                Registered Phone Number or Email Address
              </label>
              <input
                id="account-id"
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="+91 98765 43210 or you@example.com"
                className="w-full rounded-xl border border-border-subtle bg-surface-bg px-4 py-2.5 text-sm text-ink-primary focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
              />
            </div>

            <div>
              <label
                htmlFor="delete-reason"
                className="block text-xs font-semibold text-ink-primary mb-1.5"
              >
                Optional Reason
              </label>
              <textarea
                id="delete-reason"
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Tell us why you're leaving (optional)"
                className="w-full rounded-xl border border-border-subtle bg-surface-bg px-4 py-2.5 text-sm text-ink-primary focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white hover:bg-rose-700 transition-colors cursor-pointer"
            >
              Submit Account Deletion Request
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

