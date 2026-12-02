import Image from "next/image";

import logo from "@/assets/badminton-nz-logo.png";
import { cn } from "@/lib/utils";

// The Badminton NZ logo. The artwork is black, so it is inverted in dark mode.
export function BrandLogo({ className }: { className?: string }) {
  return (
    <Image
      src={logo}
      alt="Badminton New Zealand"
      className={cn("h-11 w-auto dark:invert", className)}
    />
  );
}
