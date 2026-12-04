"use client";

import { ArrowLeftIcon } from "@phosphor-icons/react";
import Link from "next/link";
import type { ReactNode } from "react";

// One level back, located above a page title. Works the same on every screen.
export function BackLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="text-link hover:text-foreground inline-flex min-h-11 items-center gap-2 text-sm font-medium"
    >
      <ArrowLeftIcon aria-hidden className="size-4" />
      {children}
    </Link>
  );
}
