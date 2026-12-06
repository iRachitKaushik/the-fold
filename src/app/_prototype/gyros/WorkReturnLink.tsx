"use client";

import type { ReactNode } from "react";

export default function WorkReturnLink({
  children,
  destination = "work",
}: {
  children: ReactNode;
  destination?: "work" | "projects";
}) {
  const href =
    `/prototype/gyros?return=${destination}#${destination}`;

  return (
    <a href={href}>
      {children}
    </a>
  );
}
