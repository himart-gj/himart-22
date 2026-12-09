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

const DAY9_BATHROOM_COVER: DriveSliceSpec = {
  driveId: "160hm4xaOmZc6QhZjy2VIIzdZZQmzZXb-",
  expectedBytes: 120437,
  expectedSha: "1bee0e9027536e5752fe51dee80da2cbe4479ca7487ffe39b268da9200d30ab6",
};

const DAY9_BATHROOM_REEL: SlicedReelSpec = {
  fileName: "20261209_bathroom_heater_uhd_60fps.mp4",
  totalBytes: 10433768,
  totalSha256: "13d71c468a58752ca488950a7e7c26ea7007d17eebf18fd847ebc993ca7ab747",
  slices: [
    { driveId: "1KnAHjEo93kU00ND1EcYkW03FElw-1CtM", expectedBytes: 4500000, expectedSha: "b30326d72c08cbb7d56b554c2f8aa17f7a151d84197d59eb90689aacca235a50" },
    { driveId: "1H2InW6g1tFgfY9eDHGpnWo4l_irkiTNh", expectedBytes: 4500000, expectedSha: "21eee4a216f8d6bebb503d993703c4c5da22659bfd1a9c86fad14444227c3122" },
    { driveId: "1O022XqhLqT3UFPw51jl7rP5HRz8wmSY8", expectedBytes: 1433768, expectedSha: "05c6ea231417373edde161555df9f3d33821e8f20d186c086ec0e51bc0d85870" },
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

async function publishDay9BathroomUhdAssets(outDir: string): Promise<void> {
  const coverBuf = await downloadDriveFile(
    DAY9_BATHROOM_COVER.driveId,
    DAY9_BATHROOM_COVER.expectedBytes,
    DAY9_BATHROOM_COVER.expectedSha
  );
  fs.writeFileSync(path.join(outDir, "20261209_bathroom_heater_cover_9x16.png"), coverBuf);

  const buffers: Buffer[] = [];
  for (let i = 0; i < DAY9_BATHROOM_REEL.slices.length; i++) {
    const s = DAY9_BATHROOM_REEL.slices[i];
    const b = await downloadDriveFile(s.driveId, s.expectedBytes, s.expectedSha);
    buffers.push(b);
  }
  const fullMp4 = Buffer.concat(buffers);
  const fullSha = crypto.createHash("sha256").update(fullMp4).digest("hex");
  if (fullMp4.length !== DAY9_BATHROOM_REEL.totalBytes || fullSha !== DAY9_BATHROOM_REEL.totalSha256) {
    throw new Error(
      `Integrity mismatch on ${DAY9_BATHROOM_REEL.fileName}: got bytes=${fullMp4.length} sha=${fullSha}`
    );
  }
  fs.writeFileSync(path.join(outDir, DAY9_BATHROOM_REEL.fileName), fullMp4);
  fs.writeFileSync(
    path.join(outDir, "20261209_bathroom_heater_status.json"),
    JSON.stringify(
      {
        ok: true,
        scheduledFor: "2026-12-09T15:22:00+09:00",
        videoBytes: fullMp4.length,
        videoSha256: fullSha,
        coverBytes: coverBuf.length,
        coverSha256: DAY9_BATHROOM_COVER.expectedSha,
        style: "swiss_kinetic_cutout_no_vo_v2",
      },
      null,
      2
    ),
    "utf-8"
  );
  console.log(`Published ${DAY9_BATHROOM_REEL.fileName} (${fullMp4.length} bytes, sha256=${fullSha})`);
}

async function main(): Promise<void> {
  const outDir = path.join(process.cwd(), "dist", "reels");
  fs.mkdirSync(outDir, { recursive: true });
  await preserveExistingLiveAssets(outDir);
  await publishDay9BathroomUhdAssets(outDir);
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
