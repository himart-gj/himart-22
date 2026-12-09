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

const DAY10_PLUX_COVER: DriveSliceSpec = {
  driveId: "18e_uQQI9SN_c8TwSTgu4LUNR9SAxqvJI",
  expectedBytes: 252177,
  expectedSha: "68c477fef4205702d1d2863593b21274493e823bcb1bb32bca03440be4abace2",
};

const DAY10_PLUX_REEL: SlicedReelSpec = {
  fileName: "20261210_plux_1plus1_uhd_60fps.mp4",
  totalBytes: 15929122,
  totalSha256: "284fddae79d129a47b669ec607da70abe8bf3e234ae11837e9e31c200d20fbca",
  slices: [
    { driveId: "1mBFYRwT7EK7CeFWRaLn9Fh667EG7eoiI", expectedBytes: 4500000, expectedSha: "94697df6d4ec35a01820f9b2ff93bc6e290103465efd6e92dea6fb916cc52ec5" },
    { driveId: "1OyTbUhPuut3SnIYSzuuOMgTRVJRSJ-Sh", expectedBytes: 4500000, expectedSha: "953f091b861ec8307bebb0bf6308ef6cfff9b2bfa385b4c7f7362645c27f50b9" },
    { driveId: "154S7jMy3vtL0WWDO8I6GyGyE-wmo5zFC", expectedBytes: 4500000, expectedSha: "25a5e3dcdf1ba41ea801b7ef152cba1a22e0b5f41a0b3a538c0b60b520794cfc" },
    { driveId: "1nKbRpg70_A4tbnBe73O23brvN0I4vlYs", expectedBytes: 2429122, expectedSha: "2dc2aeefc603c212d2731e25c336542190b1c0da2f91282d17274bc21b320add" },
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
    "20261204_airfryer_homeparty_cover_9x16.png",
    "20261204_airfryer_homeparty_uhd_60fps.mp4",
    "20261204_airfryer_homeparty_status.json",
    "20261205_hairdryer_holidaygift_cover_9x16.png",
    "20261205_hairdryer_holidaygift_uhd_60fps.mp4",
    "20261205_hairdryer_holidaygift_status.json",
    "20261209_bathroom_heater_cover_9x16.png",
    "20261209_bathroom_heater_uhd_60fps.mp4",
    "20261209_bathroom_heater_status.json",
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

async function publishDay10PluxUhdAssets(outDir: string): Promise<void> {
  const coverBuf = await downloadDriveFile(
    DAY10_PLUX_COVER.driveId,
    DAY10_PLUX_COVER.expectedBytes,
    DAY10_PLUX_COVER.expectedSha
  );
  fs.writeFileSync(path.join(outDir, "20261210_plux_1plus1_cover_9x16.jpg"), coverBuf);

  const buffers: Buffer[] = [];
  for (let i = 0; i < DAY10_PLUX_REEL.slices.length; i++) {
    const s = DAY10_PLUX_REEL.slices[i];
    const b = await downloadDriveFile(s.driveId, s.expectedBytes, s.expectedSha);
    buffers.push(b);
  }
  const fullMp4 = Buffer.concat(buffers);
  const fullSha = crypto.createHash("sha256").update(fullMp4).digest("hex");
  if (fullMp4.length !== DAY10_PLUX_REEL.totalBytes || fullSha !== DAY10_PLUX_REEL.totalSha256) {
    throw new Error(
      `Integrity mismatch on ${DAY10_PLUX_REEL.fileName}: got bytes=${fullMp4.length} sha=${fullSha}`
    );
  }
  fs.writeFileSync(path.join(outDir, DAY10_PLUX_REEL.fileName), fullMp4);
  fs.writeFileSync(
    path.join(outDir, "20261210_plux_1plus1_status.json"),
    JSON.stringify(
      {\n        ok: true,\n        scheduledFor: "2026-12-10T10:23:00+09:00",\n        videoBytes: fullMp4.length,\n        videoSha256: fullSha,\n        coverBytes: coverBuf.length,\n        coverSha256: DAY10_PLUX_COVER.expectedSha,\n        style: "gallery_white_dual_cutout_v3",\n      },
      null,
      2
    ),
    "utf-8"
  );
  console.log(`Published ${DAY10_PLUX_REEL.fileName} (${fullMp4.length} bytes, sha256=${fullSha})`);
}

async function main(): Promise<void> {
  const outDir = path.join(process.cwd(), "dist", "reels");
  fs.mkdirSync(outDir, { recursive: true });
  await preserveExistingLiveAssets(outDir);
  await publishDay10PluxUhdAssets(outDir);
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
