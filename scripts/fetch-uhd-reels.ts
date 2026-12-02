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

const DAY3_AIR_CARE_COVER: DriveSliceSpec = {
  driveId: "1wJhw2MYI7_71nSPRyaUMpzK_2BZ-_eO5",
  expectedBytes: 1326156,
  expectedSha: "6331a625ec73cafa7c9590144eb3b54f863862111ff13a1065bae01f52474b35",
};

const DAY3_AIR_CARE_REEL: SlicedReelSpec = {
  fileName: "20261203_air_care_uhd_60fps.mp4",
  totalBytes: 13025630,
  totalSha256: "7daf930a9d78f5cf03ee4d34451d378c9b6953589c894275315208bfb92fe1a4",
  slices: [
    { driveId: "1ee4lgw69nsDsT9VF7soR0RqqhpMT4A-K", expectedBytes: 4600000, expectedSha: "80519b310a2d9724f94e0c8a0b475d60ec8d5e128762254cc3f10a4469b55c9d" },
    { driveId: "1RculnxQVYCWj9DphmxeTx2UTDlKJAAuW", expectedBytes: 4600000, expectedSha: "4baf09e8aff9cbe273ad3d48b3e9fc61e9e0bd85faa8c1382eb9d3a092671ca0" },
    { driveId: "1grCmpWoFLkCp-wEQi5FdC62jzT_WQPmf", expectedBytes: 3825630, expectedSha: "b74d75e7932fb6b4192c57d0b937c1c982aef3b974931834167b470b784d703f" },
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

async function publishDay3AirCareUhdAssets(outDir: string): Promise<void> {
  const coverBuf = await downloadDriveFile(
    DAY3_AIR_CARE_COVER.driveId,
    DAY3_AIR_CARE_COVER.expectedBytes,
    DAY3_AIR_CARE_COVER.expectedSha
  );
  fs.writeFileSync(path.join(outDir, "20261203_air_care_cover_9x16.png"), coverBuf);

  const buffers: Buffer[] = [];
  for (let i = 0; i < DAY3_AIR_CARE_REEL.slices.length; i++) {
    const s = DAY3_AIR_CARE_REEL.slices[i];
    const b = await downloadDriveFile(s.driveId, s.expectedBytes, s.expectedSha);
    buffers.push(b);
  }
  const fullMp4 = Buffer.concat(buffers);
  const fullSha = crypto.createHash("sha256").update(fullMp4).digest("hex");
  if (fullMp4.length !== DAY3_AIR_CARE_REEL.totalBytes || fullSha !== DAY3_AIR_CARE_REEL.totalSha256) {
    throw new Error(
      `Integrity mismatch on ${DAY3_AIR_CARE_REEL.fileName}: got bytes=${fullMp4.length} sha=${fullSha}`
    );
  }
  fs.writeFileSync(path.join(outDir, DAY3_AIR_CARE_REEL.fileName), fullMp4);
  fs.writeFileSync(
    path.join(outDir, "20261203_air_care_status.json"),
    JSON.stringify(
      {
        ok: true,
        scheduledFor: "2026-12-03T12:00:00+09:00",
        videoBytes: fullMp4.length,
        videoSha256: fullSha,
        coverBytes: coverBuf.length,
        coverSha256: DAY3_AIR_CARE_COVER.expectedSha,
        flowClips: [
          "s1_ultrasonic_mist_sensor_red_1080p",
          "s2_pure_steam_kettle_glow_1080p",
          "s3_spaced_aircare_harmony_1080p",
        ],
      },
      null,
      2
    ),
    "utf-8"
  );
  console.log(`Published ${DAY3_AIR_CARE_REEL.fileName} (${fullMp4.length} bytes, sha256=${fullSha})`);
}

async function main(): Promise<void> {
  const outDir = path.join(process.cwd(), "dist", "reels");
  fs.mkdirSync(outDir, { recursive: true });
  await preserveExistingLiveAssets(outDir);
  await publishDay3AirCareUhdAssets(outDir);
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
