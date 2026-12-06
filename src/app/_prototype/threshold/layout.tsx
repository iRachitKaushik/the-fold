import { Cormorant_Garamond } from "next/font/google";
import type { ReactNode } from "react";

const editorial = Cormorant_Garamond({
  subsets: ["latin"],
  weight: "500",
  display: "swap",
  variable: "--font-editorial",
});

export default function PrototypeLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className={editorial.variable}>
      {children}
    </div>
  );
}
