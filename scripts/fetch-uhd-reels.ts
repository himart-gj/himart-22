import { execFileSync, execSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const LIVE_PAGES_BASE = "https://himart-gj.github.io/himart-22/reels";

interface RemoteAssetSpec {
  driveId: string;
  expectedBytes: number;
  expectedSha: string;
}

const MAIN_BG_SPEC: RemoteAssetSpec = {
  driveId: "1_ZufHh5DgKJAHVnMyJWJEZHbJ_Je16sN",
  expectedBytes: 645316,
  expectedSha: "2f3a3b83dcda3b9138c39384cbd4c6dbdd9e3c88d0cd85f8202395846b9bc1d1",
};

const SUB_BG_SPEC: RemoteAssetSpec = {
  driveId: "1UTKk4lSoJDKjEpsZzqAZETpjmE2V6TaU",
  expectedBytes: 625450,
  expectedSha: "f1e708f0348015fa920be2a6f5482a3bcb07a03df70e1db7fa73c523d047f829",
};

async function downloadDriveFile(id: string, expectedBytes?: number, expectedSha?: string): Promise<Buffer> {
  const urls = [
    `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`,
    `https://drive.google.com/uc?export=download&id=${id}&confirm=t`,
  ];
  for (const url of urls) {
    for (let attempt = 1; attempt <= 4; attempt++) {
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

async function fetchLiveUrlBuffer(url: string): Promise<Buffer> {
  for (let attempt = 1; attempt <= 4; attempt++) {
    const resp = await fetch(url, { redirect: "follow" });
    if (!resp.ok) continue;
    const buf = Buffer.from(await resp.arrayBuffer());
    if (buf.length > 1000) return buf;
  }
  throw new Error(`Failed to fetch live URL: ${url}`);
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
    "compact_space_400kwh_cover_9x16.png",
    "compact_space_400kwh_uhd_60fps.mp4",
    "compact_space_400kwh_status.json",
    "padding_loft_care_cover_9x16.png",
    "padding_loft_care_uhd_60fps.mp4",
    "padding_loft_care_status.json",
    "dec2026_sub_img1_4x5.png",
    "dec2026_sub_cover_9x16.png",
    "dec2026_status.json",
    "dec2026_bgm_v2_status.json",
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

function ensureCleanRenderEnv(): void {
  execSync(
    "sudo sed -i 's|azure.archive.ubuntu.com|archive.ubuntu.com|g' /etc/apt/sources.list /etc/apt/sources.list.d/*.sources /etc/apt/sources.list.d/*.list 2>/dev/null || true && sudo apt-get update -qq && sudo apt-get install -y -qq --no-install-recommends ffmpeg python3-venv fonts-noto-cjk",
    { stdio: "inherit" }
  );
  if (!fs.existsSync("/tmp/clean_reel_venv/bin/python")) {
    execSync(
      "python3 -m venv /tmp/clean_reel_venv && /tmp/clean_reel_venv/bin/pip install --quiet playwright pillow numpy opencv-python-headless",
      { stdio: "inherit" }
    );
  }
}

async function buildCleanDec2026Assets(outDir: string): Promise<void> {
  const mainAudioSrc = "/tmp/src_main_bgm02.mp4";
  const subAudioSrc = "/tmp/src_sub_bgm04.mp4";
  fs.writeFileSync(mainAudioSrc, await fetchLiveUrlBuffer(`${LIVE_PAGES_BASE}/dec2026_main_reel_bgm02_uhd_60fps.mp4`));
  fs.writeFileSync(subAudioSrc, await fetchLiveUrlBuffer(`${LIVE_PAGES_BASE}/dec2026_sub_reel_bgm04_uhd_60fps.mp4`));

  const mainBgPath = "/tmp/dec2026_main_bg.jpg";
  const subBgPath = "/tmp/dec2026_sub_bg.jpg";
  fs.writeFileSync(
    mainBgPath,
    await downloadDriveFile(MAIN_BG_SPEC.driveId, MAIN_BG_SPEC.expectedBytes, MAIN_BG_SPEC.expectedSha)
  );
  fs.writeFileSync(
    subBgPath,
    await downloadDriveFile(SUB_BG_SPEC.driveId, SUB_BG_SPEC.expectedBytes, SUB_BG_SPEC.expectedSha)
  );

  ensureCleanRenderEnv();

  const scriptPath = path.join(process.cwd(), "scripts", "build_clean_dec_meta_ads_ci.py");
  execFileSync(
    "/tmp/clean_reel_venv/bin/python",
    [
      scriptPath,
      "--out-dir",
      outDir,
      "--main-bg",
      mainBgPath,
      "--sub-bg",
      subBgPath,
      "--main-audio-src",
      mainAudioSrc,
      "--sub-audio-src",
      subAudioSrc,
    ],
    { stdio: "inherit" }
  );
}

async function main(): Promise<void> {
  const outDir = path.join(process.cwd(), "dist", "reels");
  fs.mkdirSync(outDir, { recursive: true });

  await preserveExistingLiveAssets(outDir);
  await buildCleanDec2026Assets(outDir);
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
