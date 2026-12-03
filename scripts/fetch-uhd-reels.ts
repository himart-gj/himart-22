import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const LIVE_PAGES_BASE = "https://himart-gj.github.io/himart-22/reels";

interface DriveSliceSpec {
  driveId: string;
  expectedBytes: number;
  expectedSha: string;
}

interface SlicedReelSpec {
  fileName: string;
  totalBytes: number;
  totalSha256: string;
  slices: DriveSliceSpec[];
}

const DAY4_AIRFRYER_COVER: DriveSliceSpec = {
  driveId: "156PmZMtmuldZnxDUHWbadObYP8W6Nn3Q",
  expectedBytes: 1164794,
  expectedSha: "ecf09492505a604095eed728af617b8624bcff210a59dcbe26a405b62a5ad61d",
};

const DAY4_AIRFRYER_REEL: SlicedReelSpec = {
  fileName: "20261204_airfryer_homeparty_uhd_60fps.mp4",
  totalBytes: 12718850,
  totalSha256: "eab797f31c3854344706789521b3661eeb53e804888fbbde7c63a5869eb933df",
  slices: [
    { driveId: "1GHY_rNMW-hu3w8g7raw22NnV6AnmC8Hl", expectedBytes: 4600000, expectedSha: "961c0aec21f3071df989761b2e3823a337928bfd6c1fd29e2a668bba8523fae1" },
    { driveId: "186sIeWpyQ3581oiGLZwtmvSbEm79Fqzg", expectedBytes: 4600000, expectedSha: "0b3a85f2513a1b014480e058d707c72c0eb3dc8a3e6d0d994eab59eb4dcd3212" },
    { driveId: "1EDDtmcshDgWCKWpzYGMlFwKa28L-dkxE", expectedBytes: 3518850, expectedSha: "a0fee5b54e9211b586a535de599e1520e06cd15aec9c3697b0c531338697f1a5" },
  ],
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
    "dec2026_main_img1_clean_4x5.png",
    "dec2026_main_img1_4x5.png",
    "dec2026_main_img2_clean_4x5.png",
    "dec2026_main_img2_4x5.png",
    "dec2026_main_cover_clean_9x16.png",
    "dec2026_main_cover_9x16.png",
    "dec2026_sub_img1_4x5.png",
    "dec2026_sub_cover_9x16.png",
    "dec2026_main_reel_clean_uhd_60fps.mp4",
    "dec2026_main_reel_bgm02_uhd_60fps.mp4",
    "dec2026_main_reel_uhd_60fps.mp4",
    "dec2026_sub_reel_clean_uhd_60fps.mp4",
    "dec2026_sub_reel_bgm04_uhd_60fps.mp4",
    "dec2026_sub_reel_uhd_60fps.mp4",
    "dec2026_status.json",
    "dec2026_bgm_v2_status.json",
    "dec2026_clean_v3_status.json",
    "20261202_sleep_mat_37c_cover_9x16.png",
    "20261202_sleep_mat_37c_uhd_60fps.mp4",
    "20261202_sleep_mat_37c_status.json",
    "20261203_air_care_cover_9x16.png",
    "20261203_air_care_uhd_60fps.mp4",
    "20261203_air_care_status.json",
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

async function publishDay4AirfryerUhdAssets(outDir: string): Promise<void> {
  const coverBuf = await downloadDriveFile(
    DAY4_AIRFRYER_COVER.driveId,
    DAY4_AIRFRYER_COVER.expectedBytes,
    DAY4_AIRFRYER_COVER.expectedSha
  );
  fs.writeFileSync(path.join(outDir, "20261204_airfryer_homeparty_cover_9x16.png"), coverBuf);

  const buffers: Buffer[] = [];
  for (let i = 0; i < DAY4_AIRFRYER_REEL.slices.length; i++) {
    const s = DAY4_AIRFRYER_REEL.slices[i];
    const b = await downloadDriveFile(s.driveId, s.expectedBytes, s.expectedSha);
    buffers.push(b);
  }
  const fullMp4 = Buffer.concat(buffers);
  const fullSha = crypto.createHash("sha256").update(fullMp4).digest("hex");
  if (fullMp4.length !== DAY4_AIRFRYER_REEL.totalBytes || fullSha !== DAY4_AIRFRYER_REEL.totalSha256) {
    throw new Error(
      `Integrity mismatch on ${DAY4_AIRFRYER_REEL.fileName}: got bytes=${fullMp4.length} sha=${fullSha}`
    );
  }
  fs.writeFileSync(path.join(outDir, DAY4_AIRFRYER_REEL.fileName), fullMp4);
  fs.writeFileSync(
    path.join(outDir, "20261204_airfryer_homeparty_status.json"),
    JSON.stringify(
      {
        ok: true,
        scheduledFor: "2026-12-04T18:00:00+09:00",
        videoBytes: fullMp4.length,
        videoSha256: fullSha,
        coverBytes: coverBuf.length,
        coverSha256: DAY4_AIRFRYER_COVER.expectedSha,
        flowClips: [
          "s1_parchment_paper_warning_1080p",
          "s2_stainless_oven_tray_slide_1080p",
          "s3_custom_oven_cabinet_harmony_1080p",
        ],
      },
      null,
      2
    ),
    "utf-8"
  );
  console.log(`Published ${DAY4_AIRFRYER_REEL.fileName} (${fullMp4.length} bytes, sha256=${fullSha})`);
}

async function main(): Promise<void> {
  const outDir = path.join(process.cwd(), "dist", "reels");
  fs.mkdirSync(outDir, { recursive: true });
  await preserveExistingLiveAssets(outDir);
  await publishDay4AirfryerUhdAssets(outDir);
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
