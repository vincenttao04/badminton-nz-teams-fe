import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

// The bar stuck to the bottom of a team page, keeping its actions in reach of
// a thumb on a phone. Spans the page's full width, edge to edge, and reaches
// into the page's bottom padding (-mb-6 against main's py-6), so at the end
// of the page it still sits on the screen's bottom edge.
export function ActionBar({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "bg-background sticky bottom-0 -mx-4 -mb-6 space-y-2 border-t px-4 py-3",
        className,
      )}
    >
      {children}
    </div>
  );
}
