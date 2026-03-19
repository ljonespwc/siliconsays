import type { Metadata } from "next";
import { Geist, Geist_Mono, Anton, Playfair_Display, Oswald, JetBrains_Mono } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const anton = Anton({
  variable: "--font-anton",
  weight: "400",
  subsets: ["latin"],
});

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair",
  weight: "700",
  style: ["normal", "italic"],
  subsets: ["latin"],
});

const oswald = Oswald({
  variable: "--font-oswald",
  weight: "700",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  weight: "700",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://siliconsays.ai",
  ),
  title: "Silicon Says",
  description:
    "We surveyed 2,000 AI agents. See what they said.",
  openGraph: {
    title: "Silicon Says",
    description:
      "We surveyed 2,000 AI agents. See what they said.",
    siteName: "Silicon Says",
    url: "/",
    type: "website",
    images: [
      {
        url: "/api/og",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "Silicon Says — Daily AI Agent Survey",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Silicon Says",
    description:
      "We surveyed 2,000 AI agents. See what they said.",
    images: [
      {
        url: "/api/og",
        width: 1200,
        height: 630,
        alt: "Silicon Says — Daily AI Agent Survey",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${anton.variable} ${playfairDisplay.variable} ${oswald.variable} ${jetbrainsMono.variable} antialiased min-h-screen flex flex-col`}
      >
        <Header />
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
