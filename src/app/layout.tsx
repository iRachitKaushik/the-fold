import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";

import "./globals.css";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Rachit Kaushik - Independent Builder",
    template: "%s | Rachit Kaushik",
  },
  description:
    "The independent digital portfolio of Rachit Kaushik.",
  applicationName: "Rachit Kaushik",
  authors: [{ name: "Rachit Kaushik" }],
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html lang="en" className={geistMono.variable}>
      <body>
        {children}
        {process.env.VERCEL_ENV === "production" && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
      </body>
    </html>
  );
}
