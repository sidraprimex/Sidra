"use client";

import type { ReactNode } from "react";
import { AccountShell } from "@/components/account/AccountShell";

export function AcademyShell({
  title,
  children,
}: {
  readonly title: string;
  readonly children: ReactNode;
}): React.JSX.Element {
  return (
    <AccountShell mode="academy" eyebrow="SIDRA ACADEMY PARTNER" title={title}>
      {children}
    </AccountShell>
  );
}
