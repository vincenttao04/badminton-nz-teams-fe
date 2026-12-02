import Link from "next/link";
import type { ReactNode } from "react";

import { BrandLogo } from "@/components/brand-logo";
import { SessionControls } from "@/components/session-controls";
import { ThemeToggle } from "@/components/theme-toggle";

// The app shell bar: the logo on the left, actions and the theme toggle on the
// right. The gold rule along the top is the brand accent.
export function NavBar({ children }: { children?: ReactNode }) {
  return (
    <header className="border-t-gold-fill bg-card sticky top-0 z-40 border-t-[3px] border-b">
      <div className="flex h-14 items-center justify-between gap-4 px-4 md:px-6">
        <Link href="/">
          <BrandLogo />
        </Link>
        <div className="flex items-center gap-2">
          {children}
          <SessionControls />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
