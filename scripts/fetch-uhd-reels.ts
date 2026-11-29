import { execFileSync, execSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const LIVE_PAGES_BASE = "https://himart-gj.github.io/himart-22/reels";

const TOPIC4_COVER_ID = "1-Z-cAoUGqFRrC54DvFyoZPF1ua0SWKoG";
const TOPIC4_COVER_BYTES = 1528810;

const TOPIC4_PLATES_ID = "1vVzubrTDbo4-WAO0slErZ2Jlks8mBM6X";
const TOPIC4_PLATES_BYTES = 3099989;
const TOPIC4_PLATES_SHA256 = "415a714c6efe03466042f6e886f872d43e5a8fcdd6993331f92d310e88ed4537";

const TOPIC4_OVERLAYS_ID = "1GikxRn672i-8d_AKW4SLJrhZ5z1Pwdwy";
const TOPIC4_OVERLAYS_BYTES = 899786;
const TOPIC4_OVERLAYS_SHA256 = "6c1df81f0bb5468488330e5829be9b4cb381ec6654ed92d1f52c148526361613";

const TOPIC4_AUDIO_FLAC_ID = "1OncwuG1ieOQsFnQlPB6AAYRS6yTicE1x";
const TOPIC4_AUDIO_FLAC_BYTES = 2383261;
const TOPIC4_AUDIO_FLAC_SHA256 = "d5fa5ed0e727d42adb6e1e1c796fd03304c32fe81cbcf9dc1bc8146ecd694e56";

async function downloadDriveFile(id: string, expectedBytes?: number, expectedSha?: string): Promise<Buffer> {
  const urls = [
    `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`,
    `https://drive.google.com/uc?export=download&id=${id}&confirm=t`,
  ];
  for (const url of urls) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      const resp = await fetch(url, { redirect: "follow" });
      if (!resp.ok) continue;
      const arr = await resp.arrayBuffer();
      const buf = Buffer.from(arr);
      if (expectedBytes && buf.length !== expectedBytes) continue;
      if (expectedSha) {
        const digest = crypto.createHash("sha256").update(buf).digest("hex");
        if (digest !== expectedSha) continue;
      }
      if (buf.length > 10000) return buf;
    }
  }
  throw new Error(`Failed to fetch Drive asset ${id}`);
}

async function preserveExistingLiveAssets(outDir: string): Promise<void> {
  const existingFiles = [
    "dishwasher_washer_care_uhd_60fps.mp4",
    "dishwasher_washer_care_status.json",
    "kepco_rebate_2026_flow_cover_9x16.png",
    "kepco_rebate_2026_flow_uhd_60fps.mp4",
    "kepco_rebate_2026_flow_status.json",
    "sub_vs_lump_3bundle_cover_9x16.png",
    "sub_vs_lump_3bundle_uhd_60fps.mp4",
    "sub_vs_lump_3bundle_status.json",
  ];
  for (const fn of existingFiles) {
    try {
      const resp = await fetch(`${LIVE_PAGES_BASE}/${fn}`, { redirect: "follow" });
      if (resp.ok) {
        const buf = Buffer.from(await resp.arrayBuffer());
        if (buf.length > 100) {
          fs.writeFileSync(path.join(outDir, fn), buf);
          console.log(`Preserved live asset ${fn} (${buf.length} bytes)`);
        }
      }
    } catch (err) {
      console.warn(`Skip preserving ${fn}:`, err);
    }
  }
}

function ensureFfmpegAndReelVenv(): void {
  if (!fs.existsSync("/usr/bin/ffmpeg")) {
    execSync(
      "sudo sed -i 's|azure.archive.ubuntu.com|archive.ubuntu.com|g' /etc/apt/sources.list /etc/apt/sources.list.d/*.sources /etc/apt/sources.list.d/*.list 2>/dev/null || true && sudo apt-get update -qq && sudo apt-get install -y -qq --no-install-recommends ffmpeg python3-venv",
      { stdio: "inherit" }
    );
  }
  if (!fs.existsSync("/tmp/reel_venv/bin/python")) {
    execSync("python3 -m venv /tmp/reel_venv && /tmp/reel_venv/bin/pip install --quiet pillow numpy opencv-python-headless", {
      stdio: "inherit",
    });
  }
}

async function buildCompactSpace400kWhMaster(outDir: string): Promise<void> {
  ensureFfmpegAndReelVenv();

  const coverBuf = await downloadDriveFile(TOPIC4_COVER_ID, TOPIC4_COVER_BYTES);
  const coverOut = path.join(outDir, "compact_space_400kwh_cover_9x16.png");
  fs.writeFileSync(coverOut, coverBuf);
  console.log(`Published Topic 4 9:16 custom cover (${coverBuf.length} bytes) to dist/reels/compact_space_400kwh_cover_9x16.png`);

  const platesBuf = await downloadDriveFile(TOPIC4_PLATES_ID, TOPIC4_PLATES_BYTES, TOPIC4_PLATES_SHA256);
  const tmpPlates = "/tmp/topic4_plates.jpg";
  fs.writeFileSync(tmpPlates, platesBuf);

  const overlaysBuf = await downloadDriveFile(TOPIC4_OVERLAYS_ID, TOPIC4_OVERLAYS_BYTES, TOPIC4_OVERLAYS_SHA256);
  const tmpOverlays = "/tmp/topic4_overlays.png";
  fs.writeFileSync(tmpOverlays, overlaysBuf);

  const audioBuf = await downloadDriveFile(TOPIC4_AUDIO_FLAC_ID, TOPIC4_AUDIO_FLAC_BYTES, TOPIC4_AUDIO_FLAC_SHA256);
  const tmpAudio = "/tmp/topic4_audio.flac";
  fs.writeFileSync(tmpAudio, audioBuf);

  const targetMp4 = path.join(outDir, "compact_space_400kwh_uhd_60fps.mp4");
  const scriptPath = path.join(process.cwd(), "scripts", "render_compact_space_uhd.py");
  execFileSync(
    "/tmp/reel_venv/bin/python",
    [scriptPath, "--plates-jpg", tmpPlates, "--overlays-png", tmpOverlays, "--audio-flac", tmpAudio, "--out-mp4", targetMp4],
    { stdio: "inherit" }
  );

  const stat = fs.statSync(targetMp4);
  const sha = crypto.createHash("sha256").update(fs.readFileSync(targetMp4)).digest("hex");
  fs.writeFileSync(
    path.join(outDir, "compact_space_400kwh_status.json"),
    JSON.stringify(
      {
        ok: true,
        grade: "UHD_BROADCAST_MASTER",
        bytes: stat.size,
        sha256: sha,
        coverBytes: coverBuf.length,
        bgmSource: "Google Flow Music (Lyria 3.5) fresh custom instrumental + synced Foley/UI SFX (zero narration)",
        updatedAt: new Date().toISOString(),
      },
      null,
      2
    ),
    "utf-8"
  );
  console.log(`Published Topic 4 Compact Space UHD 60FPS Master (${stat.size} bytes, sha256=${sha}) to dist/reels/compact_space_400kwh_uhd_60fps.mp4`);
}

async function main(): Promise<void> {
  const outDir = path.join(process.cwd(), "dist", "reels");
  fs.mkdirSync(outDir, { recursive: true });

  await preserveExistingLiveAssets(outDir);
  await buildCompactSpace400kWhMaster(outDir);
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
