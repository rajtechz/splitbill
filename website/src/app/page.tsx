import {
  ArrowRight,
  BarChart3,
  Check,
  ChevronDown,
  Globe2,
  Lock,
  Receipt,
  ShieldCheck,
  Sparkles,
  Split,
  Users,
  Zap,
} from "lucide-react";
import { DownloadBadges } from "@/components/DownloadBadges";
import { PhoneMockup } from "@/components/PhoneMockup";
import { InteractiveSplitDemo } from "@/components/InteractiveSplitDemo";

const FEATURES = [
  {
    icon: Split,
    title: "4 Flexible Split Modes",
    description:
      "Split equally, by exact amounts, by percentages, or by shares. Minor-unit precision guarantees every paise and cent balances to zero.",
  },
  {
    icon: Sparkles,
    title: "Smart Debt Simplification",
    description:
      "Automatically minimizes group transfers. Turn 15 tangled IOUs from a weekend trip into 2 or 3 clean settlements.",
  },
  {
    icon: Zap,
    title: "Instant Zero-Fee UPI",
    description:
      "Settle debts in one tap via NPCI-compliant UPI deep links for Google Pay, PhonePe, Paytm, and BHIM — with 0% transaction fees.",
  },
  {
    icon: Globe2,
    title: "9 Global Currencies",
    description:
      "Track expenses in INR, USD, EUR, GBP, AUD, CAD, SGD, AED, and JPY with automatic currency formatting for international trips.",
  },
  {
    icon: Receipt,
    title: "Receipt Proofs & AI OCR",
    description:
      "Snap and attach bill photos or UPI payment screenshots to any expense or settlement, with AI itemized Receipt OCR in SplitMate Pro.",
  },
  {
    icon: Lock,
    title: "Encrypted Sync & Permissions",
    description:
      "Encrypted local cache, automatic JWT token refresh, and granular control over Contacts, Camera, Location, and Notification permissions.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Create a Group or Add Friends",
    description:
      "Start a Trip, Home, Couple, or Office group in seconds. Pick friends directly from your phone contacts.",
  },
  {
    step: "02",
    title: "Log Expenses Any Way You Like",
    description:
      "Add an expense in any of 9 currencies, attach the receipt, and split equally, by exact amounts, percentages, or shares.",
  },
  {
    step: "03",
    title: "Simplify & Settle in One Tap",
    description:
      "Let SplitMate calculate the fewest possible payments, then settle up instantly using your favorite UPI app.",
  },
];

const FAQS = [
  {
    q: "Is SplitMate free to use?",
    a: "Yes! SplitMate's core features — creating groups, adding friends, splitting bills in 4 modes, tracking balances, and settling via zero-fee UPI — are completely free.",
  },
  {
    q: "Does SplitMate charge any fee on UPI settlements?",
    a: "Never. SplitMate launches your installed UPI app (Google Pay, PhonePe, Paytm, BHIM, CRED) directly using standard NPCI UPI deep links, so transfers happen bank-to-bank with 0% commission.",
  },
  {
    q: "How does Smart Debt Simplification work?",
    a: "Instead of everyone paying multiple people back and forth, SplitMate's debt engine nets out balances across the entire group and finds the minimum number of transfers needed to settle everyone fairly.",
  },
  {
    q: "What is included in SplitMate Pro?",
    a: "SplitMate Pro unlocks Unlimited daily expenses, AI Receipt Scanner (OCR), the Global Cross-Group Debt Simplifier, Live Foreign Currency Conversion, Excel/CSV/PDF exports, Deep History search, an ad-free experience, and a VIP Gold Profile Badge — starting with a 1-month free trial, then ₹30/month or ₹299/year (save 17%).",
  },
  {
    q: "Is my financial and contact data safe?",
    a: "Yes. SplitMate never sells your data or shares contacts with third-party ad networks. Local cache is encrypted, sessions use automatic token refresh, and you can permanently delete your account and data anytime from Profile → Delete Account or our website.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "SplitMate",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Android, iOS",
  description:
    "Smart bill splitting, group expense tracking, debt simplification, and instant zero-fee UPI settlement mobile app.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "INR",
  },
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 sm:pt-16 sm:pb-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-gradient-to-b from-brand-primary-light/65 via-surface-bg to-surface-bg"
        />

        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-secondary/30 bg-surface-card px-3.5 py-1.5 text-xs font-semibold text-brand-primary shadow-2xs">
                <span className="h-2 w-2 rounded-full bg-brand-secondary" />
                Mobile-First Expense & Bill Splitting App
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight text-ink-primary leading-[1.1]">
                Split bills fairly.{" "}
                <span className="text-brand-primary">
                  Settle in one tap via UPI.
                </span>
              </h1>

              <p className="max-w-xl text-base sm:text-lg text-ink-secondary leading-relaxed">
                From weekend Goa trips to monthly flat utilities,{" "}
                <strong className="font-semibold text-ink-primary">
                  SplitMate
                </strong>{" "}
                tracks every rupee, simplifies tangled group debts, and lets you
                settle instantly with zero fees.
              </p>

              <div id="download" className="pt-2">
                <DownloadBadges variant="dark" size="lg" />
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-ink-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-brand-primary" />
                  0% UPI Transaction Fee
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe2 className="w-4 h-4 text-brand-primary" />9 Currencies
                  Supported
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-brand-primary" />
                  Built for Trips, Roommates & Friends
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <PhoneMockup />
            </div>
          </div>
        </div>
      </section>

      {/* Highlight Strip */}
      <section className="border-y border-border-subtle bg-surface-card py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { value: "4 Modes", label: "Equal, Exact, % & Shares" },
              { value: "0% Fee", label: "Direct NPCI UPI Deep-Links" },
              { value: "9 Currencies", label: "INR, USD, EUR, GBP & more" },
              { value: "100% Sync", label: "Encrypted Cloud & Offline" },
            ].map((stat) => (
              <div key={stat.value} className="space-y-1">
                <p className="text-2xl sm:text-3xl font-extrabold text-brand-primary">
                  {stat.value}
                </p>
                <p className="text-xs sm:text-sm text-ink-secondary">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-primary">
              Everything inside the app
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-ink-primary">
              Designed to make money with friends stress-free
            </h2>
            <p className="mt-3 text-base text-ink-secondary">
              Every screen in SplitMate is built for speed — log an expense in
              under 5 seconds and let the app handle the math.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="group rounded-3xl bg-surface-card p-7 border border-border-subtle shadow-xs hover:shadow-lg hover:shadow-brand-primary/5 hover:border-brand-secondary/50 transition-all duration-200"
                >
                  <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-primary-light text-brand-primary group-hover:bg-brand-primary group-hover:text-white transition-colors">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-ink-primary mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-ink-secondary leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="py-20 bg-surface-card border-y border-border-subtle"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-primary">
              How SplitMate Works
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-ink-primary">
              From dinner bill to settled in 3 simple steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="relative rounded-3xl bg-surface-bg p-7 border border-border-subtle"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-primary text-sm font-bold text-white mb-5">
                  {item.step}
                </span>
                <h3 className="text-lg font-bold text-ink-primary mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-ink-secondary leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Split Demo */}
      <section id="demo" className="py-20 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <InteractiveSplitDemo />
        </div>
      </section>

      {/* Insights, Exports & Referrals Spotlight */}
      <section className="py-16 bg-[#0E4936] text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div className="space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-brand-secondary-light">
                <BarChart3 className="w-3.5 h-3.5" />
                Insights, Exports & Referrals
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Track every group spend with visual analytics
              </h2>
              <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                See where your group money goes across 10 expense categories
                including Food, Groceries, Transport, Rent, Utilities, and
                Travel. Invite friends via Refer & Earn inside the SplitMate app.
              </p>
              <ul className="space-y-2.5 text-sm text-white/90">
                <li className="flex items-center gap-2.5">
                  <BarChart3 className="w-4 h-4 text-brand-secondary" />
                  Category pie charts & monthly spending breakdowns
                </li>
                <li className="flex items-center gap-2.5">
                  <Zap className="w-4 h-4 text-brand-secondary" />
                  Instant FCM push notifications when friends add or settle bills
                </li>
                <li className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-brand-secondary" />
                  Export full group ledgers to Excel, CSV & PDF (Pro)
                </li>
              </ul>
            </div>

            <div className="rounded-3xl bg-white/10 border border-white/15 p-6 sm:p-8 backdrop-blur-xs">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Payment Methods", value: "UPI, Cash & Bank Transfer" },
                  { label: "7 Group Types", value: "Trip, Home, Couple, Family, Friends, Office" },
                  { label: "Data Security", value: "Encrypted Cache & Token Refresh" },
                  { label: "Cloud Backup", value: "MongoDB Atlas & Cloudinary" },
                ].map((card) => (
                  <div
                    key={card.label}
                    className="rounded-2xl bg-white/10 p-4 border border-white/10"
                  >
                    <p className="text-[11px] uppercase tracking-wider text-brand-secondary-light font-semibold">
                      {card.label}
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-white">
                      {card.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing: Free vs Pro */}
      <section id="pricing" className="py-20 sm:py-24 bg-surface-card">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-primary">
              Simple App Plans
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-ink-primary">
              Free for everyday splitting. Pro for power travelers.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Free Plan */}
            <div className="rounded-3xl border border-border-subtle bg-surface-bg p-8 flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-bold text-ink-primary">
                  SplitMate Free
                </h3>
                <p className="mt-1 text-sm text-ink-secondary">
                  Everything you need for roommates, dinners & friends.
                </p>
                <p className="mt-6 text-4xl font-extrabold text-ink-primary">
                  ₹0
                  <span className="text-sm font-medium text-ink-secondary">
                    {" "}
                    / forever
                  </span>
                </p>

                <ul className="mt-6 space-y-3 text-sm text-ink-primary">
                  {[
                    "Up to 4 expenses per day",
                    "Equal, Exact, Percentage, Shares & Unequal splitting",
                    "Unlimited friends & active groups",
                    "One-tap zero-fee UPI settlements & proof attachments",
                    "Basic cross-group debt simplifier & search",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-brand-primary mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href="#download"
                className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-brand-primary px-5 py-3 text-sm font-semibold text-brand-primary hover:bg-brand-primary-light transition-colors"
              >
                Download Free App
              </a>
            </div>

            {/* Pro Plan */}
            <div className="relative rounded-3xl border-2 border-brand-primary bg-surface-card p-8 shadow-xl shadow-brand-primary/10 flex flex-col justify-between">
              <span className="absolute -top-3.5 right-6 rounded-full bg-brand-primary px-3.5 py-1 text-xs font-bold text-white">
                1-Month Free Trial
              </span>

              <div>
                <h3 className="text-xl font-bold text-ink-primary">
                  SplitMate Pro
                </h3>
                <p className="mt-1 text-sm text-ink-secondary">
                  Built for frequent travelers & large group organizers.
                </p>
                <div className="mt-6 flex flex-wrap items-baseline gap-3">
                  <p className="text-4xl font-extrabold text-ink-primary">
                    ₹299
                    <span className="text-sm font-medium text-ink-secondary">
                      {" "}
                      / year
                    </span>
                  </p>
                  <span className="text-xs font-semibold text-brand-primary bg-brand-primary-light px-2.5 py-1 rounded-full">
                    or ₹30/mo • Save 17%
                  </span>
                </div>

                <ul className="mt-6 space-y-3 text-sm text-ink-primary">
                  {[
                    "Unlimited daily expenses",
                    "AI Receipt Scanner (OCR)",
                    "Global Cross-Group Debt Simplifier",
                    "Live Foreign Currency Conversion (9 currencies)",
                    "Export to Excel, CSV & PDF + Deep History search",
                    "Ad-free experience & VIP Gold Profile Badge",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-brand-primary mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href="#download"
                className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white hover:bg-brand-primary-dark transition-colors shadow-md shadow-brand-primary/20"
              >
                Upgrade Inside App <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion (native details/summary for zero-JS accessibility & SEO) */}
      <section id="faq" className="py-20 border-t border-border-subtle">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-primary">
              Questions & Answers
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink-primary">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-2xl bg-surface-card border border-border-subtle p-5 open:shadow-sm transition-shadow"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm sm:text-base font-semibold text-ink-primary">
                  <span>{faq.q}</span>
                  <ChevronDown className="w-5 h-5 text-ink-secondary shrink-0 transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm text-ink-secondary leading-relaxed">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final App-First CTA Banner */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl rounded-[2.5rem] bg-gradient-to-br from-[#176B50] to-[#0E4936] p-8 sm:p-14 text-white shadow-2xl shadow-brand-primary/25">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-xl space-y-3">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Ready to stop chasing friends for money?
              </h2>
              <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                Download SplitMate on Android or iOS and settle your next trip,
                dinner, or apartment bill in seconds.
              </p>
            </div>
            <DownloadBadges variant="light" size="lg" />
          </div>
        </div>
      </section>
    </>
  );
}
