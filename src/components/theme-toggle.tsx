"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
    setMounted(true);
  }, []);

  function handleToggle() {
    const nextDark = !isDark;
    setIsDark(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);
    try {
      localStorage.setItem("klip-theme", nextDark ? "dark" : "light");
    } catch {
      // Ignore storage errors in restricted browsing modes.
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={isDark}
      aria-label={isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
      className="inline-flex min-h-11 items-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 text-sm font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-subtle)] active:scale-[0.98]"
    >
      {mounted && isDark ? (
        <>
          <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Mode Terang</span>
        </>
      ) : (
        <>
          <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Mode Gelap</span>
        </>
      )}
    </button>
  );
}
