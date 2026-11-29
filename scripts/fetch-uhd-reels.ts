import { execFileSync, execSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const LIVE_PAGES_BASE = "https://himart-gj.github.io/himart-22/reels";

interface StaticPngAsset {
  fileName: string;
  driveId: string;
  expectedBytes: number;
  expectedSha: string;
}

const DEC2026_PNG_ASSETS: StaticPngAsset[] = [
  {
    fileName: "dec2026_main_img1_4x5.png",
    driveId: "1eDg-Ey9_afpdDb-GTZsC56E8Ivo_E8nF",
    expectedBytes: 982212,
    expectedSha: "cc5780758bc151b6acf2e838d353d656d5a20306781dca9f3e1bf31b2eae382e",
  },
  {
    fileName: "dec2026_main_img2_4x5.png",
    driveId: "1RxeLvaeZCopgQnCBxOe4Iyx_RuuXMp7M",
    expectedBytes: 251696,
    expectedSha: "2ab04d2e53039e7ae9badc13374ab6926cd6a3b0904d54f50fe528ea8e59f55a",
  },
  {
    fileName: "dec2026_sub_img1_4x5.png",
    driveId: "1aZMADwIhYBjOl3vwImFhmT_YUsWv6GSD",
    expectedBytes: 957606,
    expectedSha: "f23f5ed3a804b841a31f4b161569ccb921e3ab6ea7003b93ae57f92852c54c1b",
  },
  {
    fileName: "dec2026_main_cover_9x16.png",
    driveId: "1zwiobiqc6AL7AU79qsoDrvjj66GE966i",
    expectedBytes: 1139022,
    expectedSha: "9093131b6e575df55b466b7d541c2a7e38915c5d4b33d28cb9e71d19a09a363c",
  },
  {
    fileName: "dec2026_sub_cover_9x16.png",
    driveId: "15j-2s7W3teMRHaFVUKOO0dSFYSzqXwd7",
    expectedBytes: 1123189,
    expectedSha: "07ce886b6af92db339ab7b30ccf557526b703e4b8ba494707e1646ce7cf08f79",
  },
];

interface ReelBuildSpec {
  outMp4Name: string;
  bgDriveId: string;
  bgBytes: number;
  bgSha: string;
  overlaysDriveId: string;
  overlaysBytes: number;
  overlaysSha: string;
  audioDriveId: string;
  audioBytes: number;
  audioSha: string;
  cuts: string;
  accentBgr: string;
}

const DEC2026_REEL_SPECS: ReelBuildSpec[] = [
  {
    outMp4Name: "dec2026_main_reel_uhd_60fps.mp4",
    bgDriveId: "1_ZufHh5DgKJAHVnMyJWJEZHbJ_Je16sN",
    bgBytes: 645316,
    bgSha: "2f3a3b83dcda3b9138c39384cbd4c6dbdd9e3c88d0cd85f8202395846b9bc1d1",
    overlaysDriveId: "1SuyR-xCbyIdowOPL_u4BWzYaLpX_3gSY",
    overlaysBytes: 628438,
    overlaysSha: "c8e390f1802868e58f6975606a2d3f5f96f0687c04b6f920a8c43c3311ceb7fc",
    audioDriveId: "1w3Oc31-tT8TyF0mW-rxhOXHcIhBK-zfL",
    audioBytes: 2676994,
    audioSha: "0cd2ed9e7dbe26188ed4b8b5c54de3d10a8b243d0071fe9f659d1e8721fbb7df",
    cuts: "0.0,3.274,7.5,10.7741,14.8",
    accentBgr: "82,196,255",
  },
  {
    outMp4Name: "dec2026_sub_reel_uhd_60fps.mp4",
    bgDriveId: "1UTKk4lSoJDKjEpsZzqAZETpjmE2V6TaU",
    bgBytes: 625450,
    bgSha: "f1e708f0348015fa920be2a6f5482a3bcb07a03df70e1db7fa73c523d047f829",
    overlaysDriveId: "1kFmINz9hqT0ju9SNdM2tFml4KCxwzrY7",
    overlaysBytes: 675166,
    overlaysSha: "807ae90593c5b676f4532d64446ae8bbc816b82e59a58676ac750a518d682450",
    audioDriveId: "1hxMjpd5PaT0_lR3cBVcrX3gPyJ0LQJMI",
    audioBytes: 2754358,
    audioSha: "ff898aa94e641f3533ee6ba455a3faeb3e1ff40a539d2f467811c167521ab2dc",
    cuts: "0.0,3.4,7.2446,11.2152,14.8",
    accentBgr: "190,235,96",
  },
];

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
    "compact_space_400kwh_cover_9x16.png",
    "compact_space_400kwh_uhd_60fps.mp4",
    "compact_space_400kwh_status.json",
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

async function buildDec2026MetaAdsAssets(outDir: string): Promise<void> {
  ensureFfmpegAndReelVenv();

  const statusAssets: Record<string, { bytes: number; sha256: string }> = {};

  for (const png of DEC2026_PNG_ASSETS) {
    const buf = await downloadDriveFile(png.driveId, png.expectedBytes, png.expectedSha);
    const dst = path.join(outDir, png.fileName);
    fs.writeFileSync(dst, buf);
    statusAssets[png.fileName] = { bytes: buf.length, sha256: png.expectedSha };
    console.log(`Published ${png.fileName} (${buf.length} bytes)`);
  }

  const scriptPath = path.join(process.cwd(), "scripts", "render_dec_meta_ads_202612.py");
  for (let idx = 0; idx < DEC2026_REEL_SPECS.length; idx++) {
    const spec = DEC2026_REEL_SPECS[idx];
    const tmpBg = `/tmp/dec2026_bg_${idx}.jpg`;
    const tmpOv = `/tmp/dec2026_ov_${idx}.png`;
    const tmpAudio = `/tmp/dec2026_aud_${idx}.flac`;

    fs.writeFileSync(tmpBg, await downloadDriveFile(spec.bgDriveId, spec.bgBytes, spec.bgSha));
    fs.writeFileSync(tmpOv, await downloadDriveFile(spec.overlaysDriveId, spec.overlaysBytes, spec.overlaysSha));
    fs.writeFileSync(tmpAudio, await downloadDriveFile(spec.audioDriveId, spec.audioBytes, spec.audioSha));

    const targetMp4 = path.join(outDir, spec.outMp4Name);
    execFileSync(
      "/tmp/reel_venv/bin/python",
      [
        scriptPath,
        "--bg-jpg",
        tmpBg,
        "--overlays-png",
        tmpOv,
        "--audio-flac",
        tmpAudio,
        "--cuts",
        spec.cuts,
        "--accent-bgr",
        spec.accentBgr,
        "--out-mp4",
        targetMp4,
      ],
      { stdio: "inherit" }
    );

    const mp4Buf = fs.readFileSync(targetMp4);
    const sha = crypto.createHash("sha256").update(mp4Buf).digest("hex");
    statusAssets[spec.outMp4Name] = { bytes: mp4Buf.length, sha256: sha };
    console.log(`Published ${spec.outMp4Name} (${mp4Buf.length} bytes, sha256=${sha})`);
  }

  fs.writeFileSync(
    path.join(outDir, "dec2026_status.json"),
    JSON.stringify(
      {
        ok: true,
        grade: "UHD_BROADCAST_MASTER",
        assets: statusAssets,
        updatedAt: new Date().toISOString(),
      },
      null,
      2
    ),
    "utf-8"
  );
}

async function main(): Promise<void> {
  const outDir = path.join(process.cwd(), "dist", "reels");
  fs.mkdirSync(outDir, { recursive: true });

  await preserveExistingLiveAssets(outDir);
  await buildDec2026MetaAdsAssets(outDir);
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
