import assert from "node:assert/strict";
import test from "node:test";
import {
  buildDownloadFilename,
  extractTikTokUrl,
  formatDuration,
  normalizeTikWmMediaUrl,
  parseTikWmResponse,
} from "./tiktok.ts";

test("extractTikTokUrl accepts full, short, and share-text TikTok links", () => {
  assert.equal(
    extractTikTokUrl("https://www.tiktok.com/@creator/video/7301234567890123456"),
    "https://www.tiktok.com/@creator/video/7301234567890123456"
  );
  assert.equal(
    extractTikTokUrl("Lihat video ini https://vt.tiktok.com/ZSF123456/."),
    "https://vt.tiktok.com/ZSF123456/"
  );
  assert.equal(
    extractTikTokUrl("vm.tiktok.com/ZM8123456/"),
    "https://vm.tiktok.com/ZM8123456/"
  );
});

test("extractTikTokUrl rejects non-TikTok, empty, and root-only URLs", () => {
  assert.equal(extractTikTokUrl(""), null);
  assert.equal(extractTikTokUrl("https://www.tiktok.com/"), null);
  assert.equal(extractTikTokUrl("https://youtube.com/watch?v=123"), null);
  assert.equal(extractTikTokUrl("https://faketiktok.com/@user/video/1"), null);
  assert.equal(extractTikTokUrl("javascript:alert(1)"), null);
});

test("normalizeTikWmMediaUrl resolves relative and http URLs", () => {
  assert.equal(
    normalizeTikWmMediaUrl("/video/media/play/123.mp4"),
    "https://www.tikwm.com/video/media/play/123.mp4"
  );
  assert.equal(
    normalizeTikWmMediaUrl("http://cdn.example.com/a.mp4"),
    "https://cdn.example.com/a.mp4"
  );
  assert.equal(normalizeTikWmMediaUrl(""), null);
});

test("parseTikWmResponse extracts metadata and omits duplicate HD URL", () => {
  const result = parseTikWmResponse({
    code: 0,
    msg: "success",
    data: {
      id: "730123456789",
      title: "Tutorial singkat",
      cover: "/cover.jpg",
      duration: 65,
      play: "https://cdn.tikwm.com/no-wm.mp4",
      hdplay: "https://cdn.tikwm.com/hd.mp4",
      music: "/audio.mp3",
      author: {
        unique_id: "budi.dev",
        nickname: "Budi",
      },
    },
  });

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.data.thumbnail, "https://www.tikwm.com/cover.jpg");
    assert.equal(result.data.mp4Url, "https://cdn.tikwm.com/no-wm.mp4");
    assert.equal(result.data.hdUrl, "https://cdn.tikwm.com/hd.mp4");
    assert.equal(result.data.mp3Url, "https://www.tikwm.com/audio.mp3");
    assert.equal(result.data.creatorName, "Budi");
    assert.equal(result.data.creatorUsername, "budi.dev");
  }

  const sameHd = parseTikWmResponse({
    code: 0,
    data: {
      id: "1",
      play: "https://cdn.tikwm.com/same.mp4",
      hdplay: "https://cdn.tikwm.com/same.mp4",
    },
  });
  assert.equal(sameHd.ok, true);
  if (sameHd.ok) {
    assert.equal(sameHd.data.hdUrl, null);
  }
});

test("parseTikWmResponse maps rate-limit and private video errors", () => {
  const limited = parseTikWmResponse({
    code: -1,
    msg: "Free Api Limit: 1 request/second.",
  });
  assert.equal(limited.ok, false);
  if (!limited.ok) {
    assert.equal(limited.status, 429);
  }

  const missing = parseTikWmResponse({
    code: -1,
    msg: "Url parsing is failed! Video is private or not found.",
  });
  assert.equal(missing.ok, false);
  if (!missing.ok) {
    assert.equal(missing.status, 404);
  }
});

test("formatDuration and buildDownloadFilename format cleanly", () => {
  assert.equal(formatDuration(0), "00:00");
  assert.equal(formatDuration(42), "00:42");
  assert.equal(formatDuration(3661), "1:01:01");
  assert.equal(
    buildDownloadFilename("user.name!", "98765", "mp4", "hd"),
    "klip-username-98765-hd.mp4"
  );
});
