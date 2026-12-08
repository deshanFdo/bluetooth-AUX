import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://audio-switch.vercel.app"),
  title: {
    default:
      "WaveDock — Switch AUX & Bluetooth Without Unplugging | Free Windows & Linux Audio Switcher",
    template: "%s | WaveDock",
  },
  description:
    "Free lightweight top-edge Dynamic Island for Windows 10/11 & Ubuntu/Debian Linux. Stop unplugging your 3.5mm AUX cable just to hear an already-connected Bluetooth headset — switch outputs & mics in 1 click, split Spotify onto AUX while Discord uses Bluetooth, mirror audio with sync delay, and view live synced lyrics at ~0% idle CPU.",
  keywords: [
    "WaveDock",
    "switch between aux and bluetooth headphones windows 11 without unplugging",
    "use bluetooth headphones without unplugging aux cable",
    "play spotify on speakers and discord on headphones windows 11",
    "play audio on bluetooth and wired headphones at same time windows 11",
    "bluetooth audio sync delay windows 11",
    "free per app audio router windows 11",
    "floating synced lyrics widget spotify youtube music windows 11",
    "ubuntu pipewire dynamic island audio switcher",
    "bluetooth headphone battery monitor windows 11",
  ],
  authors: [{ name: "Deshan Fernando" }],
  creator: "Deshan Fernando",
  alternates: {
    canonical: "/",
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
  openGraph: {
    type: "website",
    url: "https://audio-switch.vercel.app",
    siteName: "WaveDock",
    title:
      "WaveDock — Switch AUX & Bluetooth Without Unplugging (Free Windows & Linux App)",
    description:
      "Top-edge Dynamic Island for Windows 10/11 & Ubuntu/Debian Linux. Instant AUX/Bluetooth switching, per-app split audio (music on AUX + Discord on Bluetooth), dual output sync, and live synced lyrics.",
  },
  twitter: {
    card: "summary_large_image",
    title: "WaveDock — Switch AUX & Bluetooth Without Unplugging (Free App)",
    description:
      "Stop unplugging your 3.5mm AUX cable to use Bluetooth. Split music onto AUX while Discord uses headset, follow synced lyrics, and monitor headset battery at ~0% idle CPU.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body className="bg-[#f3f2ee] font-sans text-[#141416] antialiased selection:bg-[#ff4d29]/20 selection:text-[#141416]">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
