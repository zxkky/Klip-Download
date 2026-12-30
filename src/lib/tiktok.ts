export interface TikTokVideoData {
  id: string;
  title: string;
  thumbnail: string;
  duration: number;
  creatorName: string;
  creatorUsername: string;
  mp4Url: string;
  hdUrl: string | null;
  mp3Url: string | null;
}

export type ParseResult =
  | { ok: true; data: TikTokVideoData }
  | { ok: false; error: string; status: number };

const TIKWM_ORIGIN = "https://www.tikwm.com";
const URL_IN_TEXT_REGEX = /https?:\/\/[^\s"'<>]+/i;
const BARE_TIKTOK_REGEX = /(?:^|\s)((?:www\.|m\.|vm\.|vt\.|lite\.)?tiktok\.com\/[^\s"'<>]+)/i;

function isAllowedTikTokHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return host === "tiktok.com" || host.endsWith(".tiktok.com");
}

export function extractTikTokUrl(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  let candidate: string | null = null;
  const fullMatch = trimmed.match(URL_IN_TEXT_REGEX);
  if (fullMatch) {
    candidate = fullMatch[0];
  } else {
    const bareMatch = trimmed.match(BARE_TIKTOK_REGEX);
    if (bareMatch) {
      candidate = `https://${bareMatch[1]}`;
    }
  }

  if (!candidate) return null;

  // Strip trailing punctuation often included when copying from chat apps.
  candidate = candidate.replace(/[),.;!?]+$/, "");

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    if (!isAllowedTikTokHost(parsed.hostname)) {
      return null;
    }
    if (!parsed.pathname || parsed.pathname === "/") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function normalizeTikWmMediaUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith("https://")) {
    return trimmed;
  }
  if (trimmed.startsWith("http://")) {
    return trimmed.replace(/^http:\/\//i, "https://");
  }
  if (trimmed.startsWith("/")) {
    return `${TIKWM_ORIGIN}${trimmed}`;
  }
  return null;
}

interface TikWmPayload {
  code?: number;
  msg?: string;
  data?: {
    id?: string;
    title?: string;
    cover?: string;
    origin_cover?: string;
    duration?: number;
    play?: string;
    hdplay?: string;
    music?: string;
    music_info?: {
      play?: string;
    };
    author?: {
      unique_id?: string;
      nickname?: string;
    };
  };
}

export function parseTikWmResponse(payload: unknown): ParseResult {
  if (!payload || typeof payload !== "object") {
    return {
      ok: false,
      error: "Respons dari layanan TikTok tidak dapat dibaca. Coba lagi.",
      status: 502,
    };
  }

  const body = payload as TikWmPayload;
  const msg = typeof body.msg === "string" ? body.msg.toLowerCase() : "";

  if (body.code !== 0 || !body.data) {
    if (msg.includes("limit") || msg.includes("1 request") || msg.includes("too many")) {
      return {
        ok: false,
        error: "Permintaan terlalu cepat. Tunggu beberapa detik lalu coba lagi.",
        status: 429,
      };
    }

    if (
      msg.includes("private") ||
      msg.includes("not found") ||
      msg.includes("deleted") ||
      msg.includes("invalid") ||
      msg.includes("url")
    ) {
      return {
        ok: false,
        error: "Video tidak ditemukan, sudah dihapus, atau bersifat privat.",
        status: 404,
      };
    }

    return {
      ok: false,
      error: "Video tidak dapat diambil. Pastikan tautan valid dan akun tidak privat.",
      status: 422,
    };
  }

  const item = body.data;
  const mp4Url = normalizeTikWmMediaUrl(item.play);

  if (!mp4Url) {
    return {
      ok: false,
      error: "Tautan unduhan video MP4 tidak tersedia untuk postingan ini.",
      status: 422,
    };
  }

  const rawHdUrl = normalizeTikWmMediaUrl(item.hdplay);
  const hdUrl = rawHdUrl && rawHdUrl !== mp4Url ? rawHdUrl : null;
  const mp3Url =
    normalizeTikWmMediaUrl(item.music) ??
    normalizeTikWmMediaUrl(item.music_info?.play);
  const thumbnail =
    normalizeTikWmMediaUrl(item.cover) ??
    normalizeTikWmMediaUrl(item.origin_cover) ??
    "";

  const creatorUsername =
    typeof item.author?.unique_id === "string" && item.author.unique_id.trim()
      ? item.author.unique_id.trim()
      : "tiktok";
  const creatorName =
    typeof item.author?.nickname === "string" && item.author.nickname.trim()
      ? item.author.nickname.trim()
      : creatorUsername;

  const duration =
    typeof item.duration === "number" && Number.isFinite(item.duration) && item.duration > 0
      ? Math.floor(item.duration)
      : 0;

  return {
    ok: true,
    data: {
      id: typeof item.id === "string" && item.id.trim() ? item.id.trim() : "video",
      title: typeof item.title === "string" ? item.title.trim() : "",
      thumbnail,
      duration,
      creatorName,
      creatorUsername,
      mp4Url,
      hdUrl,
      mp3Url,
    },
  };
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "00:00";
  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;

  const mm = String(minutes).padStart(2, "0");
  const ss = String(secs).padStart(2, "0");
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function buildDownloadFilename(
  creatorUsername: string,
  id: string,
  ext: "mp4" | "mp3",
  suffix?: string
): string {
  const safeUser = creatorUsername.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24) || "tiktok";
  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24) || "video";
  const part = suffix ? `-${suffix}` : "";
  return `klip-${safeUser}-${safeId}${part}.${ext}`;
}
