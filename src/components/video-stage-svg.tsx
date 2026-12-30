interface VideoStageSvgProps {
  variant: "desktop" | "mobile";
}

export function VideoStageSvg({ variant }: VideoStageSvgProps) {
  if (variant === "mobile") {
    return (
      <div
        aria-hidden="true"
        className="flex items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3"
      >
        <div className="flex min-w-0 items-center gap-3">
          {/* Fixed-size miniature 9:16 video frame + waveform SVG so it never scales disproportionately */}
          <svg
            viewBox="0 0 112 44"
            width={112}
            height={44}
            fill="none"
            className="h-11 w-28 shrink-0"
          >
            <rect
              x="1"
              y="2"
              width="26"
              height="40"
              rx="4"
              fill="var(--surface-subtle)"
              stroke="var(--border-strong)"
              strokeWidth="1.25"
            />
            <polygon points="11,17 11,27 19,22" fill="var(--accent)" />

            <g stroke="var(--ink)" strokeWidth="2" strokeLinecap="round">
              <line x1="42" y1="18" x2="42" y2="26" />
              <line x1="50" y1="12" x2="50" y2="32" />
              <line x1="58" y1="15" x2="58" y2="29" />
              <line x1="66" y1="8" x2="66" y2="36" stroke="var(--accent)" />
              <line x1="74" y1="14" x2="74" y2="30" />
              <line x1="82" y1="18" x2="82" y2="26" />
              <line x1="90" y1="12" x2="90" y2="32" />
              <line x1="98" y1="16" x2="98" y2="28" />
            </g>
          </svg>

          <div className="hidden min-w-0 sm:block">
            <p className="truncate text-xs font-semibold text-[var(--ink)]">
              Pratinjau 9:16 &amp; Ekstrak Audio
            </p>
            <p className="truncate text-xs text-[var(--ink-muted)]">
              Video tanpa watermark siap putar
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[var(--ink)]">
          <span className="rounded border border-[var(--border)] bg-[var(--surface-subtle)] px-2 py-1">
            MP4
          </span>
          <span className="rounded border border-[var(--border)] bg-[var(--surface-subtle)] px-2 py-1">
            HD
          </span>
          <span className="rounded border border-[var(--border)] bg-[var(--surface-subtle)] px-2 py-1">
            MP3
          </span>
        </div>
      </div>
    );
  }

  return (
    <svg
      viewBox="0 0 360 520"
      width={360}
      height={520}
      fill="none"
      role="img"
      aria-label="Ilustrasi bingkai video vertikal 9 banding 16 tanpa watermark dan ekstraksi audio MP3"
      className="mx-auto h-auto w-full max-w-[360px]"
    >
      {/* Outer studio frame */}
      <rect
        x="1"
        y="1"
        width="358"
        height="518"
        rx="14"
        fill="var(--surface)"
        stroke="var(--border)"
        strokeWidth="1.5"
      />

      {/* Top editorial technical header bar */}
      <line x1="20" y1="48" x2="340" y2="48" stroke="var(--border)" strokeWidth="1" />
      <text
        x="24"
        y="31"
        fill="var(--ink)"
        fontSize="12"
        fontWeight="700"
        fontFamily="var(--font-sans), sans-serif"
      >
        PRATINJAU 9:16
      </text>
      <text
        x="336"
        y="31"
        textAnchor="end"
        fill="var(--ink-muted)"
        fontSize="11"
        fontWeight="600"
        fontFamily="var(--font-sans), sans-serif"
      >
        MP4 / HD / MP3
      </text>

      {/* Main vertical 9:16 video canvas with crop registration marks */}
      <rect
        x="68"
        y="72"
        width="224"
        height="324"
        rx="12"
        fill="var(--surface-subtle)"
        stroke="var(--border-strong)"
        strokeWidth="1.5"
      />

      {/* Corner crop marks (editorial viewfinder motif) */}
      <g stroke="var(--ink)" strokeWidth="2" strokeLinecap="square">
        <path d="M54 88 V60 H82" />
        <path d="M278 60 H306 V88" />
        <path d="M54 380 V408 H82" />
        <path d="M278 408 H306 V380" />
      </g>

      {/* Film perforation ticks on left and right margins */}
      <g fill="var(--border-strong)">
        <rect x="28" y="108" width="12" height="6" rx="1.5" />
        <rect x="28" y="142" width="12" height="6" rx="1.5" />
        <rect x="28" y="176" width="12" height="6" rx="1.5" />
        <rect x="28" y="210" width="12" height="6" rx="1.5" />
        <rect x="28" y="244" width="12" height="6" rx="1.5" />
        <rect x="28" y="278" width="12" height="6" rx="1.5" />
        <rect x="28" y="312" width="12" height="6" rx="1.5" />
        <rect x="28" y="346" width="12" height="6" rx="1.5" />

        <rect x="320" y="108" width="12" height="6" rx="1.5" />
        <rect x="320" y="142" width="12" height="6" rx="1.5" />
        <rect x="320" y="176" width="12" height="6" rx="1.5" />
        <rect x="320" y="210" width="12" height="6" rx="1.5" />
        <rect x="320" y="244" width="12" height="6" rx="1.5" />
        <rect x="320" y="278" width="12" height="6" rx="1.5" />
        <rect x="320" y="312" width="12" height="6" rx="1.5" />
        <rect x="320" y="346" width="12" height="6" rx="1.5" />
      </g>

      {/* Center play emblem */}
      <circle
        cx="180"
        cy="214"
        r="34"
        fill="var(--surface)"
        stroke="var(--ink)"
        strokeWidth="2"
      />
      <polygon points="172,199 172,229 198,214" fill="var(--accent)" />

      {/* Clean frame safe-zone guides */}
      <line
        x1="92"
        y1="286"
        x2="268"
        y2="286"
        stroke="var(--border)"
        strokeWidth="1"
        strokeDasharray="4 4"
      />
      <text
        x="180"
        y="314"
        textAnchor="middle"
        fill="var(--ink)"
        fontSize="13"
        fontWeight="700"
        fontFamily="var(--font-sans), sans-serif"
      >
        Tanpa Watermark
      </text>
      <text
        x="180"
        y="334"
        textAnchor="middle"
        fill="var(--ink-muted)"
        fontSize="11"
        fontWeight="500"
        fontFamily="var(--font-sans), sans-serif"
      >
        Tempel tautan untuk memutar video
      </text>

      {/* Video timeline scrubber inside frame */}
      <rect x="92" y="362" width="176" height="4" rx="2" fill="var(--border)" />
      <rect x="92" y="362" width="76" height="4" rx="2" fill="var(--accent)" />
      <circle cx="168" cy="364" r="5" fill="var(--ink)" />

      {/* Bottom audio track waveform bar */}
      <line x1="20" y1="432" x2="340" y2="432" stroke="var(--border)" strokeWidth="1" />
      <text
        x="24"
        y="460"
        fill="var(--ink)"
        fontSize="11"
        fontWeight="700"
        fontFamily="var(--font-sans), sans-serif"
      >
        AUDIO MP3
      </text>
      <text
        x="24"
        y="478"
        fill="var(--ink-muted)"
        fontSize="11"
        fontWeight="500"
        fontFamily="var(--font-sans), sans-serif"
      >
        Ekstrak jalur suara asli
      </text>

      <g stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round">
        <line x1="176" y1="462" x2="176" y2="474" />
        <line x1="186" y1="454" x2="186" y2="482" />
        <line x1="196" y1="458" x2="196" y2="478" />
        <line x1="206" y1="448" x2="206" y2="488" stroke="var(--accent)" />
        <line x1="216" y1="455" x2="216" y2="481" />
        <line x1="226" y1="461" x2="226" y2="475" />
        <line x1="236" y1="451" x2="236" y2="485" />
        <line x1="246" y1="459" x2="246" y2="477" />
        <line x1="256" y1="463" x2="256" y2="473" />
        <line x1="266" y1="453" x2="266" y2="483" stroke="var(--accent)" />
        <line x1="276" y1="458" x2="276" y2="478" />
        <line x1="286" y1="462" x2="286" y2="474" />
        <line x1="296" y1="455" x2="296" y2="481" />
        <line x1="306" y1="460" x2="306" y2="476" />
        <line x1="316" y1="464" x2="316" y2="472" />
        <line x1="326" y1="458" x2="326" y2="478" />
      </g>
    </svg>
  );
}
