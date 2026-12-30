"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  ClipboardPaste,
  Download,
  ExternalLink,
  Film,
  Loader2,
  Music,
  X,
} from "lucide-react";
import {
  buildDownloadFilename,
  extractTikTokUrl,
  formatDuration,
  type TikTokVideoData,
} from "@/lib/tiktok";
import { VideoStageSvg } from "@/components/video-stage-svg";

type DownloadKind = "mp4" | "hd" | "mp3";

export function Downloader() {
  const [urlInput, setUrlInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TikTokVideoData | null>(null);
  const [downloading, setDownloading] = useState<DownloadKind | null>(null);
  const [downloadNote, setDownloadNote] = useState<string | null>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);

  async function handlePaste() {
    setError(null);
    setDownloadNote(null);

    if (!navigator.clipboard || !navigator.clipboard.readText) {
      setError(
        "Browser ini tidak mendukung tempel otomatis. Tempel tautan secara manual di kolom input."
      );
      return;
    }

    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        setError("Clipboard kosong. Salin tautan video TikTok terlebih dahulu.");
        return;
      }
      setUrlInput(text.trim());
    } catch {
      setError(
        "Akses clipboard ditolak browser. Tempel tautan secara manual dengan Ctrl+V atau tahan kolom input."
      );
    }
  }

  function handleClear() {
    setUrlInput("");
    setError(null);
    setResult(null);
    setDownloadNote(null);
    setVideoFailed(false);
    setThumbFailed(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setDownloadNote(null);
    setVideoFailed(false);
    setThumbFailed(false);

    const validUrl = extractTikTokUrl(urlInput);
    if (!validUrl) {
      setResult(null);
      setError(
        "Tautan tidak valid. Masukkan tautan video publik dari tiktok.com, vm.tiktok.com, atau vt.tiktok.com."
      );
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("/api/tiktok", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: validUrl }),
      });

      const payload = (await response.json()) as {
        data?: TikTokVideoData;
        error?: string;
      };

      if (!response.ok || !payload.data) {
        setError(
          payload.error ||
            "Video tidak dapat diambil. Pastikan tautan benar dan video bersifat publik."
        );
        return;
      }

      setResult(payload.data);
    } catch {
      setError(
        "Gagal terhubung ke server. Periksa koneksi internet Anda lalu coba lagi."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleDownload(
    url: string,
    kind: DownloadKind,
    filename: string
  ) {
    setDownloading(kind);
    setDownloadNote(null);

    try {
      const response = await fetch(url, { mode: "cors" });
      if (!response.ok) {
        throw new Error("Upstream download failed");
      }

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    } catch {
      window.open(url, "_blank", "noopener,noreferrer");
      setDownloadNote(
        "Unduhan langsung dibatasi CORS oleh sumber file. Tautan dibuka di tab baru agar Anda bisa menyimpannya."
      );
    } finally {
      setDownloading(null);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-[minmax(0,1.15fr)_360px] lg:items-start lg:gap-x-12 lg:gap-y-8 xl:grid-cols-[minmax(0,1.2fr)_390px]">
      {/* Block 1: Headline, URL form, error, and empty state */}
      <section
        aria-label="Pengunduh video TikTok"
        className="min-w-0 space-y-6 sm:space-y-8 lg:col-start-1"
      >
        <div className="space-y-3">
          <h1 className="text-[clamp(1.75rem,4vw,2.85rem)] font-bold leading-[1.12] tracking-tight text-[var(--ink)]">
            Unduh video TikTok tanpa watermark
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
            Tempel tautan video publik untuk memutar pratinjau dan menyimpan
            berkas MP4, kualitas HD jika tersedia, atau audio MP3 langsung ke
            perangkat Anda.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          <label
            htmlFor="tiktok-url"
            className="block text-sm font-semibold text-[var(--ink)]"
          >
            Tautan TikTok
          </label>

          {/* Mobile: stacked input + 2-column button bar; Tablet/Laptop: inline input + Paste + Submit */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-stretch">
            <div className="relative flex min-w-0 flex-1 items-center rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] focus-within:border-[var(--accent)] focus-within:ring-2 focus-within:ring-[var(--accent)]/20">
              <input
                id="tiktok-url"
                name="url"
                type="url"
                inputMode="url"
                autoComplete="off"
                spellCheck={false}
                value={urlInput}
                onChange={(event) => {
                  setUrlInput(event.target.value);
                  if (error) setError(null);
                }}
                placeholder="https://vt.tiktok.com/... atau https://www.tiktok.com/@..."
                aria-invalid={error ? "true" : "false"}
                aria-describedby={error ? "url-error" : "url-hint"}
                className="min-h-11 w-full min-w-0 bg-transparent px-3.5 py-2 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none"
              />
              {urlInput.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  aria-label="Hapus tautan"
                  className="mr-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:shrink-0">
              <button
                type="button"
                onClick={handlePaste}
                disabled={loading}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--surface-subtle)] active:scale-[0.99] disabled:opacity-50"
              >
                <ClipboardPaste className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Tempel</span>
              </button>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)] active:scale-[0.99] disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2
                      className="h-4 w-4 shrink-0 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Memuat...</span>
                  </>
                ) : (
                  <span>Ambil Video</span>
                )}
              </button>
            </div>
          </div>

          <p id="url-hint" className="text-xs leading-relaxed text-[var(--ink-muted)] sm:text-sm">
            Mendukung tautan penuh tiktok.com serta tautan pendek vm.tiktok.com
            dan vt.tiktok.com.
          </p>
        </form>

        {error && (
          <div
            id="url-error"
            role="alert"
            className="flex items-start gap-3 rounded-lg border border-[var(--error-border)] bg-[var(--error-bg)] p-4 text-sm text-[var(--error-ink)]"
          >
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0"
              aria-hidden="true"
            />
            <p className="min-w-0 leading-relaxed">{error}</p>
          </div>
        )}

        {/* Empty state: distinct compact mobile SVG vs desktop editorial details */}
        {!loading && !error && !result && (
          <div className="space-y-4">
            <div className="lg:hidden">
              <VideoStageSvg variant="mobile" />
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-[var(--border)] pt-5 sm:grid-cols-2">
              <div className="space-y-1">
                <h2 className="text-sm font-semibold text-[var(--ink)]">
                  Format tautan publik
                </h2>
                <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                  Salin tautan dari menu Bagikan di aplikasi TikTok atau
                  browser. Video dari akun privat tidak dapat diakses.
                </p>
              </div>
              <div className="space-y-1">
                <h2 className="text-sm font-semibold text-[var(--ink)]">
                  Unduhan langsung
                </h2>
                <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                  Berkas MP4, HD, dan MP3 diambil langsung ke perangkat Anda
                  tanpa transit penyimpanan di server.
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Block 2: Preview stage sits ABOVE download controls on mobile/tablet, and sticky right column on laptop */}
      <aside
        aria-label="Pratinjau media video"
        className={`min-w-0 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-8 ${
          !loading && !result ? "hidden lg:block" : "block"
        }`}
      >
        {loading && (
          <div className="mx-auto max-w-[220px] rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 sm:max-w-[260px] sm:p-4 lg:max-w-none">
            <div className="mb-3 flex items-center justify-between border-b border-[var(--border)] pb-2.5 text-xs font-semibold text-[var(--ink-muted)]">
              <span>PRATINJAU 9:16</span>
              <span>MEMUAT</span>
            </div>
            <div className="aspect-[9/16] w-full animate-pulse rounded-lg bg-[var(--surface-subtle)]" />
          </div>
        )}

        {!loading && !result && <VideoStageSvg variant="desktop" />}

        {!loading && result && (
          <div className="mx-auto max-w-[220px] rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 sm:max-w-[260px] sm:p-4 lg:max-w-none">
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-[var(--border)] pb-2.5 text-xs text-[var(--ink-muted)]">
              <span className="truncate font-semibold text-[var(--ink)]">
                @{result.creatorUsername}
              </span>
              {result.duration > 0 && (
                <span className="shrink-0 tabular-nums">
                  {formatDuration(result.duration)}
                </span>
              )}
            </div>

            {!videoFailed ? (
              <video
                key={result.mp4Url}
                src={result.mp4Url}
                poster={result.thumbnail || undefined}
                controls
                playsInline
                preload="metadata"
                width={360}
                height={640}
                onError={() => setVideoFailed(true)}
                className="aspect-[9/16] w-full rounded-lg border border-[var(--border)] bg-black object-cover"
              >
                Browser Anda tidak mendukung pemutaran video HTML5.
              </video>
            ) : result.thumbnail && !thumbFailed ? (
              <img
                src={result.thumbnail}
                alt={`Thumbnail video oleh ${result.creatorName}`}
                width={360}
                height={640}
                onError={() => setThumbFailed(true)}
                className="aspect-[9/16] w-full rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] object-cover"
              />
            ) : (
              <div className="flex aspect-[9/16] w-full flex-col items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-center text-xs text-[var(--ink-muted)]">
                <Film className="h-6 w-6" aria-hidden="true" />
                <span>Pratinjau tidak tersedia</span>
              </div>
            )}
          </div>
        )}
      </aside>

      {/* Block 3: Metadata and download controls sit BELOW preview on mobile/tablet, and left column row 2 on laptop */}
      {(loading || result) && (
        <div className="min-w-0 lg:col-start-1">
          {loading && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <p className="mb-4 text-sm font-medium text-[var(--ink-muted)]">
                Mengambil metadata video dari TikTok...
              </p>
              <div className="space-y-3">
                <div className="h-4 w-36 animate-pulse rounded bg-[var(--surface-subtle)]" />
                <div className="h-6 w-56 animate-pulse rounded bg-[var(--surface-subtle)]" />
                <div className="h-4 w-full animate-pulse rounded bg-[var(--surface-subtle)]" />
                <div className="h-4 w-3/4 animate-pulse rounded bg-[var(--surface-subtle)]" />
              </div>
              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="h-12 w-full animate-pulse rounded-lg bg-[var(--surface-subtle)] sm:col-span-2" />
                <div className="h-12 w-full animate-pulse rounded-lg bg-[var(--surface-subtle)]" />
                <div className="h-12 w-full animate-pulse rounded-lg bg-[var(--surface-subtle)]" />
              </div>
            </div>
          )}

          {!loading && result && (
            <article
              aria-label="Detail video dan tombol unduhan"
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
            >
              <div className="space-y-2.5 border-b border-[var(--border)] pb-5">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--ink-muted)]">
                  <span className="truncate font-semibold text-[var(--ink)]">
                    @{result.creatorUsername}
                  </span>
                  {result.duration > 0 && (
                    <span className="tabular-nums">
                      Durasi {formatDuration(result.duration)}
                    </span>
                  )}
                </div>

                <h2 className="text-lg font-bold leading-snug text-[var(--ink)] break-words sm:text-xl">
                  {result.creatorName}
                </h2>

                <p className="text-sm leading-relaxed text-[var(--ink-muted)] break-words line-clamp-4">
                  {result.title || "Video ini tidak memiliki caption."}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={downloading !== null}
                  onClick={() =>
                    handleDownload(
                      result.mp4Url,
                      "mp4",
                      buildDownloadFilename(result.creatorUsername, result.id, "mp4")
                    )
                  }
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[var(--ink)] px-4 text-sm font-semibold text-[var(--surface)] transition-opacity hover:opacity-90 active:scale-[0.99] disabled:opacity-50 sm:col-span-2"
                >
                  {downloading === "mp4" ? (
                    <>
                      <Loader2
                        className="h-4 w-4 shrink-0 animate-spin"
                        aria-hidden="true"
                      />
                      <span>Menyiapkan MP4...</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Download MP4 (No Watermark)</span>
                    </>
                  )}
                </button>

                {result.hdUrl && (
                  <button
                    type="button"
                    disabled={downloading !== null}
                    onClick={() =>
                      handleDownload(
                        result.hdUrl!,
                        "hd",
                        buildDownloadFilename(
                          result.creatorUsername,
                          result.id,
                          "mp4",
                          "hd"
                        )
                      )
                    }
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--surface-subtle)] active:scale-[0.99] disabled:opacity-50"
                  >
                    {downloading === "hd" ? (
                      <>
                        <Loader2
                          className="h-4 w-4 shrink-0 animate-spin"
                          aria-hidden="true"
                        />
                        <span>Menyiapkan Video HD...</span>
                      </>
                    ) : (
                      <>
                        <Film className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Download HD</span>
                      </>
                    )}
                  </button>
                )}

                {result.mp3Url && (
                  <button
                    type="button"
                    disabled={downloading !== null}
                    onClick={() =>
                      handleDownload(
                        result.mp3Url!,
                        "mp3",
                        buildDownloadFilename(result.creatorUsername, result.id, "mp3")
                      )
                    }
                    className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--surface-subtle)] active:scale-[0.99] disabled:opacity-50 ${
                      !result.hdUrl ? "sm:col-span-2" : ""
                    }`}
                  >
                    {downloading === "mp3" ? (
                      <>
                        <Loader2
                          className="h-4 w-4 shrink-0 animate-spin"
                          aria-hidden="true"
                        />
                        <span>Menyiapkan Audio MP3...</span>
                      </>
                    ) : (
                      <>
                        <Music className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Download Audio (MP3)</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {downloadNote && (
                <p
                  role="status"
                  className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-[var(--ink-muted)]"
                >
                  <ExternalLink
                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{downloadNote}</span>
                </p>
              )}
            </article>
          )}
        </div>
      )}
    </div>
  );
}
