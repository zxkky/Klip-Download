import { NextResponse } from "next/server";
import { extractTikTokUrl, parseTikWmResponse } from "@/lib/tiktok";

const TIKWM_API_URL = "https://www.tikwm.com/api/";

export async function POST(request: Request) {
  let body: { url?: unknown };

  try {
    body = (await request.json()) as { url?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Format permintaan tidak valid." },
      { status: 400 }
    );
  }

  if (typeof body.url !== "string") {
    return NextResponse.json(
      { error: "Masukkan tautan video TikTok terlebih dahulu." },
      { status: 400 }
    );
  }

  const validUrl = extractTikTokUrl(body.url);
  if (!validUrl) {
    return NextResponse.json(
      {
        error:
          "Tautan tidak dikenali. Gunakan tautan publik dari tiktok.com, vm.tiktok.com, atau vt.tiktok.com.",
      },
      { status: 400 }
    );
  }

  try {
    const formBody = new URLSearchParams({
      url: validUrl,
      hd: "1",
    });

    // shortcut: uses TikWM public endpoint (~1 req/s shared limit), swap to a keyed API key/endpoint if traffic grows.
    const upstream = await fetch(TIKWM_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
        Accept: "application/json",
        "User-Agent": "Mozilla/5.0 (compatible; KlipDownloader/1.0)",
      },
      body: formBody.toString(),
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });

    if (upstream.status === 429) {
      return NextResponse.json(
        { error: "Layanan sedang sibuk. Tunggu beberapa detik lalu coba lagi." },
        { status: 429 }
      );
    }

    if (!upstream.ok) {
      return NextResponse.json(
        { error: "Layanan pengambil video sedang tidak merespons. Coba lagi sebentar." },
        { status: 502 }
      );
    }

    const payload: unknown = await upstream.json();
    const parsed = parseTikWmResponse(payload);

    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: parsed.status });
    }

    return NextResponse.json({ data: parsed.data }, { status: 200 });
  } catch (err) {
    if (err instanceof Error && err.name === "TimeoutError") {
      return NextResponse.json(
        { error: "Permintaan melebihi batas waktu. Periksa koneksi lalu coba lagi." },
        { status: 504 }
      );
    }

    return NextResponse.json(
      { error: "Gagal terhubung ke layanan TikTok. Coba lagi beberapa saat." },
      { status: 502 }
    );
  }
}
