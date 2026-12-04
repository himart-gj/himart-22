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

const DAY5_HAIRDRYER_COVER: DriveSliceSpec = {
  driveId: "1npzA-S4728zozszRUrju7MtQ1ua8tmYp",
  expectedBytes: 1289060,
  expectedSha: "1fc4c318d331b26f468ffbbc78dcaae01f5f5e9782b49d833fd0e15781d7655c",
};

const DAY5_HAIRDRYER_REEL: SlicedReelSpec = {
  fileName: "20261205_hairdryer_holidaygift_uhd_60fps.mp4",
  totalBytes: 12969394,
  totalSha256: "f5901c6ed89c80461f1edf5aec751ce02da39a3c8cd039d08a66d59bf833bbb2",
  slices: [
    { driveId: "1NXKREHBaoZ9nRju77q0tDiKOe135jC3s", expectedBytes: 4600000, expectedSha: "de537e029cc80a0588849cba18a8a50c3b34dca43a0254f21a7e62b2f37e9300" },
    { driveId: "1RwmtL1WCM-yRi9ARLRDGh4dhyJGod7GX", expectedBytes: 4600000, expectedSha: "d7429e44e5beaf95c04a51108304f90df641742b0ee72f46d67db8caf5eb33b1" },
    { driveId: "11tPkuqTIIprjPl2orpIzD0ss4bZX1L9m", expectedBytes: 3769394, expectedSha: "916c93c7739160efb54a96a47f16cea6e93812f4e3ad96f5c4fb997d883d2412" },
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

async function publishDay5HairdryerUhdAssets(outDir: string): Promise<void> {
  const coverBuf = await downloadDriveFile(
    DAY5_HAIRDRYER_COVER.driveId,
    DAY5_HAIRDRYER_COVER.expectedBytes,
    DAY5_HAIRDRYER_COVER.expectedSha
  );
  fs.writeFileSync(path.join(outDir, "20261205_hairdryer_holidaygift_cover_9x16.png"), coverBuf);

  const buffers: Buffer[] = [];
  for (let i = 0; i < DAY5_HAIRDRYER_REEL.slices.length; i++) {
    const s = DAY5_HAIRDRYER_REEL.slices[i];
    const b = await downloadDriveFile(s.driveId, s.expectedBytes, s.expectedSha);
    buffers.push(b);
  }
  const fullMp4 = Buffer.concat(buffers);
  const fullSha = crypto.createHash("sha256").update(fullMp4).digest("hex");
  if (fullMp4.length !== DAY5_HAIRDRYER_REEL.totalBytes || fullSha !== DAY5_HAIRDRYER_REEL.totalSha256) {
    throw new Error(
      `Integrity mismatch on ${DAY5_HAIRDRYER_REEL.fileName}: got bytes=${fullMp4.length} sha=${fullSha}`
    );
  }
  fs.writeFileSync(path.join(outDir, DAY5_HAIRDRYER_REEL.fileName), fullMp4);
  fs.writeFileSync(
    path.join(outDir, "20261205_hairdryer_holidaygift_status.json"),
    JSON.stringify(
      {
        ok: true,
        scheduledFor: "2026-12-05T11:00:00+09:00",
        videoBytes: fullMp4.length,
        videoSha256: fullSha,
        coverBytes: coverBuf.length,
        coverSha256: DAY5_HAIRDRYER_COVER.expectedSha,
        flowClips: [
          "s1_magnetic_nozzle_jet_wind_1080p",
          "s2_scalp_55c_distance_glow_1080p",
          "s3_holiday_vanity_gift_trio_1080p",
        ],
      },
      null,
      2
    ),
    "utf-8"
  );
  console.log(`Published ${DAY5_HAIRDRYER_REEL.fileName} (${fullMp4.length} bytes, sha256=${fullSha})`);
}

async function main(): Promise<void> {
  const outDir = path.join(process.cwd(), "dist", "reels");
  fs.mkdirSync(outDir, { recursive: true });
  await preserveExistingLiveAssets(outDir);
  await publishDay5HairdryerUhdAssets(outDir);
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
