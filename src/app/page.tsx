import { Downloader } from "@/components/downloader";
import { ThemeToggle } from "@/components/theme-toggle";

export default function HomePage() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-3xl flex-col px-4 py-5 sm:px-6 sm:py-8 lg:max-w-6xl lg:px-10 lg:py-10">
      <header className="flex items-center justify-between border-b border-[var(--border)] pb-4 sm:pb-5">
        <div className="flex items-baseline gap-3">
          <span className="text-xl font-bold tracking-tight text-[var(--ink)]">
            Klip
          </span>
          <span className="hidden text-xs font-medium text-[var(--ink-muted)] sm:inline">
            Pengunduh Video &amp; Audio TikTok
          </span>
        </div>
        <ThemeToggle />
      </header>

      <main className="flex-1 py-6 sm:py-10 lg:py-12">
        <Downloader />
      </main>

      <footer className="flex flex-col gap-1 border-t border-[var(--border)] pt-5 text-xs leading-relaxed text-[var(--ink-muted)] sm:flex-row sm:items-center sm:justify-between">
        <span>
          Berkas media diunduh langsung dari tautan sumber dan tidak disimpan di
          server.
        </span>
        <span className="hidden sm:inline">MP4 Tanpa Watermark / HD / MP3</span>
      </footer>
    </div>
  );
}
