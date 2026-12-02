import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const poppins = localFont({
  src: [
    { path: "../fonts/Poppins-Regular.ttf", weight: "400", style: "normal" },
    { path: "../fonts/Poppins-Medium.ttf", weight: "500", style: "normal" },
    { path: "../fonts/Poppins-SemiBold.ttf", weight: "600", style: "normal" },
    { path: "../fonts/Poppins-Bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-poppins",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://splitmate.app";

export const viewport: Viewport = {
  themeColor: "#176B50",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "SplitMate — Split Bills, Track Group Expenses & Settle via UPI",
    template: "%s | SplitMate",
  },
  description:
    "SplitMate is the smart mobile app for splitting bills with friends, roommates, and travel groups. Features 4 split modes, smart debt simplification, 9 currencies, and zero-fee instant UPI settlements.",
  keywords: [
    "SplitMate",
    "bill splitting app",
    "expense tracker",
    "split expenses with friends",
    "UPI bill split",
    "group expense manager",
    "trip expense splitter",
    "debt simplification app",
    "roommate expense app",
  ],
  authors: [{ name: "SplitMate" }],
  creator: "SplitMate",
  publisher: "SplitMate",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "SplitMate",
    title: "SplitMate — Split Bills & Settle Instantly via UPI",
    description:
      "Split group expenses fairly with Equal, Exact, Percentage, or Shares modes. Simplify debts automatically and settle in one tap with zero-fee UPI.",
    images: [
      {
        url: "/app-icon.png",
        width: 512,
        height: 512,
        alt: "SplitMate App Icon",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SplitMate — Smart Bill Splitting & Instant UPI Settlements",
    description:
      "Split expenses with friends, simplify group debts, and settle in one tap via Google Pay, PhonePe, or Paytm.",
    images: ["/app-icon.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: siteUrl,
  },
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('splitmate-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (stored === 'dark' || (!stored && prefersDark)) {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={poppins.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen flex flex-col bg-surface-bg text-ink-primary antialiased selection:bg-brand-primary-light selection:text-brand-primary">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
