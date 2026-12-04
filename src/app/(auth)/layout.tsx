import type { ReactNode } from "react";

import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";

// Sign-in pages: no NavBar, one centred column under the logo.
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="relative mx-auto flex w-full max-w-[480px] flex-1 flex-col justify-center gap-8 px-4 py-10">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <BrandLogo className="h-24 self-center" />
      {children}
    </main>
  );
}
