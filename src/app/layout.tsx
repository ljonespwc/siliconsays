import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Silicon Says",
  description:
    "We surveyed 2,000 AI agents. See what they said.",
  openGraph: {
    title: "Silicon Says",
    description:
      "We surveyed 2,000 AI agents. See what they said.",
    siteName: "Silicon Says",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Silicon Says",
    description:
      "We surveyed 2,000 AI agents. See what they said.",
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
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
