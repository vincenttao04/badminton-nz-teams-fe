import type { ReactNode } from "react";

import { Typography } from "@/components/typography";

// The single page title block:
// - A short gold accent bar
// - One h1 with an optional status badge beside it
// - An optional description
// - An actions slot
export function PageHeader({
  title,
  badge,
  description,
  actions,
}: {
  title: string;
  badge?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="space-y-3">
      <span aria-hidden className="bg-gold-fill block h-[3px] w-10" />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Typography variant="h1">{title}</Typography>
            {badge}
          </div>
          {description ? (
            <Typography variant="body-sm" className="text-muted-foreground">
              {description}
            </Typography>
          ) : null}
        </div>
        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {actions}
          </div>
        ) : null}
      </div>
    </div>
  );
}
