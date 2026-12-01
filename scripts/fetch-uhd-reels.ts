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

const DAY2_SLEEP_MAT_COVER: DriveSliceSpec = {
  driveId: "1vnrqLDY2-8kUhBZuNQUqWXiIWAsSb9wb",
  expectedBytes: 1438030,
  expectedSha: "fe242f42d19b811a76f2c99e60392c26b0729df7f850b7bc3da488f58ebafbf2",
};

const DAY2_SLEEP_MAT_REEL: SlicedReelSpec = {
  fileName: "20261202_sleep_mat_37c_uhd_60fps.mp4",
  totalBytes: 12783264,
  totalSha256: "de111483dd2c0183546a3e20cc3240f16afefe88ffd27c1599eaed1931952c59",
  slices: [
    { driveId: "1cb1_Cqnf3r-DldC0XnaQfjYDb5XaQHVW", expectedBytes: 4600000, expectedSha: "b220fae1da37e81d7a88b9c9f8507eb705a337187e3f1e98a2e3ebfc947f3cfb" },
    { driveId: "1Zhsvk8rTw4m0eNZWaBa1Yyf8bhg6iARL", expectedBytes: 4600000, expectedSha: "4b26af45a2198abea9d6658b3507c4bb480b74a9a91d4eb3fa5e0b8872ec1c25" },
    { driveId: "1QeWCy-_kVIObCIvuUpfi48VBQEqolCJf", expectedBytes: 3583264, expectedSha: "1461678e746da3e20dc017b0274b4c114719b6011f081d48194bcd0bcd34a4e0" }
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

async function publishDay2SleepMatUhdAssets(outDir: string): Promise<void> {
  const coverBuf = await downloadDriveFile(
    DAY2_SLEEP_MAT_COVER.driveId,
    DAY2_SLEEP_MAT_COVER.expectedBytes,
    DAY2_SLEEP_MAT_COVER.expectedSha
  );
  fs.writeFileSync(path.join(outDir, "20261202_sleep_mat_37c_cover_9x16.png"), coverBuf);

  const buffers: Buffer[] = [];
  for (let i = 0; i < DAY2_SLEEP_MAT_REEL.slices.length; i++) {
    const s = DAY2_SLEEP_MAT_REEL.slices[i];
    const b = await downloadDriveFile(s.driveId, s.expectedBytes, s.expectedSha);
    buffers.push(b);
  }
  const fullMp4 = Buffer.concat(buffers);
  const fullSha = crypto.createHash("sha256").update(fullMp4).digest("hex");
  if (fullMp4.length !== DAY2_SLEEP_MAT_REEL.totalBytes || fullSha !== DAY2_SLEEP_MAT_REEL.totalSha256) {
    throw new Error(
      `Integrity mismatch on ${DAY2_SLEEP_MAT_REEL.fileName}: got bytes=${fullMp4.length} sha=${fullSha}`
    );
  }
  fs.writeFileSync(path.join(outDir, DAY2_SLEEP_MAT_REEL.fileName), fullMp4);
  fs.writeFileSync(
    path.join(outDir, "20261202_sleep_mat_37c_status.json"),
    JSON.stringify(
      {
        ok: true,
        scheduledFor: "2026-12-02T19:00:00+09:00",
        videoBytes: fullMp4.length,
        videoSha256: fullSha,
        coverBytes: coverBuf.length,
        coverSha256: DAY2_SLEEP_MAT_COVER.expectedSha,
        flowClips: ["s1_winter_bedroom_lamp", "s2_carbon_mat_macro", "s3_pillow_safe_morning"],
      },
      null,
      2
    ),
    "utf-8"
  );
  console.log(`Published ${DAY2_SLEEP_MAT_REEL.fileName} (${fullMp4.length} bytes, sha256=${fullSha})`);
}

async function main(): Promise<void> {
  const outDir = path.join(process.cwd(), "dist", "reels");
  fs.mkdirSync(outDir, { recursive: true });
  await preserveExistingLiveAssets(outDir);
  await publishDay2SleepMatUhdAssets(outDir);
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
