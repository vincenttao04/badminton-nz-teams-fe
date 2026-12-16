"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

const SetWideContext = createContext<(wide: boolean) => void>(() => {});

// The team area's main column: narrow and centred for a phone, with room for
// a sticky action bar. On a computer it widens while a page shows a second
// column (Team lists).
export function TeamMain({ children }: { children: ReactNode }) {
  const [wide, setWide] = useState(false);
  return (
    <SetWideContext value={setWide}>
      <main
        className={cn(
          "mx-auto flex w-full max-w-[480px] flex-1 flex-col px-4 py-6",
          wide && "lg:max-w-[896px]",
        )}
      >
        {children}
      </main>
    </SetWideContext>
  );
}

// Widens the main column while `wide` is set. The effect's cleanup narrows it
// again when the page closes the column, leaves, or is kept hidden by the
// router for back navigation (which runs the cleanup too).
export function useWideMain(wide: boolean) {
  const setWide = useContext(SetWideContext);
  useEffect(() => {
    if (!wide) return;
    setWide(true);
    return () => setWide(false);
  }, [wide, setWide]);
}
