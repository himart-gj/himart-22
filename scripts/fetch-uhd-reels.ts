import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const LIVE_PAGES_BASE = "https://himart-gj.github.io/himart-22/reels";

interface DriveSliceSpec {
  driveId: string;
  expectedBytes: number;
  expectedSha: string;
}

const DAY1_COVER_SPEC: DriveSliceSpec = {
  driveId: "1GI_NPRuP0qBzL3TG9-JMNRKaiskxjc6F",
  expectedBytes: 1860435,
  expectedSha: "2e366d0f3df58ad53eaf9f93bdb6968e5019590a93add337725e509597520457",
};

const DAY1_UHD_MP4_SLICES: DriveSliceSpec[] = [
  {
    driveId: "1m4prM3bF6qpxquKoB66J6im_90XWuSrT",
    expectedBytes: 5900000,
    expectedSha: "a6e60ea8c95bad0f8dda613bffdedf6c41886708fbaebf89910b2d8390184b48",
  },
  {
    driveId: "1_Ta_Y3bT5NLi7mwKN530Ejpmpm9XZLJb",
    expectedBytes: 5900000,
    expectedSha: "adaf844e513c6546ce2c5d01f870893bb7a2c169b43afef1d5aaa5ab27ca81bc",
  },
  {
    driveId: "1MJiSF74N_xPYMOk5dJl1mUVVMFGwEB9w",
    expectedBytes: 5900000,
    expectedSha: "1aa5aa78b0a7de0f4639e9b157c120c4548664a7197bc0748abedb8e2dfd357e",
  },
  {
    driveId: "1hFfsQdbsZvlFP7pL7orXuAmSMqVcg3TG",
    expectedBytes: 5726831,
    expectedSha: "329f2fd09103a1010f1ce1a9ef9213efb2aac47c95483f3187ae79d43a01b4f4",
  },
];

const DAY1_UHD_TOTAL_BYTES = 23426831;
const DAY1_UHD_TOTAL_SHA256 = "77ba441dc9641105b4d288f8450ea0c673374f8100d71852a0d30936ee5fb991";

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
    "dec2026_main_img1_4x5.png",
    "dec2026_main_img2_4x5.png",
    "dec2026_sub_img1_4x5.png",
    "dec2026_main_cover_9x16.png",
    "dec2026_sub_cover_9x16.png",
    "dec2026_main_reel_uhd_60fps.mp4",
    "dec2026_sub_reel_uhd_60fps.mp4",
    "dec2026_status.json",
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

async function publishDay1PaddingCareMaster(outDir: string): Promise<void> {
  const coverBuf = await downloadDriveFile(
    DAY1_COVER_SPEC.driveId,
    DAY1_COVER_SPEC.expectedBytes,
    DAY1_COVER_SPEC.expectedSha
  );
  const coverPath = path.join(outDir, "padding_loft_care_cover_9x16.png");
  fs.writeFileSync(coverPath, coverBuf);
  console.log(`Published padding_loft_care_cover_9x16.png (${coverBuf.length} bytes)`);

  const sliceBuffers: Buffer[] = [];
  for (let i = 0; i < DAY1_UHD_MP4_SLICES.length; i++) {
    const s = DAY1_UHD_MP4_SLICES[i];
    const b = await downloadDriveFile(s.driveId, s.expectedBytes, s.expectedSha);
    sliceBuffers.push(b);
    console.log(`Fetched lossless UHD slice #${i} (${b.length} bytes)`);
  }

  const fullMp4 = Buffer.concat(sliceBuffers);
  const fullSha = crypto.createHash("sha256").update(fullMp4).digest("hex");
  if (fullMp4.length !== DAY1_UHD_TOTAL_BYTES || fullSha !== DAY1_UHD_TOTAL_SHA256) {
    throw new Error(
      `Lossless UHD MP4 integrity mismatch: got bytes=${fullMp4.length} sha=${fullSha}, expected bytes=${DAY1_UHD_TOTAL_BYTES} sha=${DAY1_UHD_TOTAL_SHA256}`
    );
  }

  const mp4Path = path.join(outDir, "padding_loft_care_uhd_60fps.mp4");
  fs.writeFileSync(mp4Path, fullMp4);

  fs.writeFileSync(
    path.join(outDir, "padding_loft_care_status.json"),
    JSON.stringify(
      {
        ok: true,
        grade: "UHD_BROADCAST_MASTER",
        bytes: fullMp4.length,
        sha256: fullSha,
        coverBytes: coverBuf.length,
        coverSha256: DAY1_COVER_SPEC.expectedSha,
        scheduledFor: "2026-12-01T18:30:00+09:00",
        bgmSource: "Google Flow Music (Lyria 3.5) Warm French Lounge fresh instrumental + winter garment Foley/UI SFX (zero narration)",
        updatedAt: new Date().toISOString(),
      },
      null,
      2
    ),
    "utf-8"
  );
  console.log(`Published padding_loft_care_uhd_60fps.mp4 (${fullMp4.length} bytes, sha256=${fullSha})`);
}

async function main(): Promise<void> {
  const outDir = path.join(process.cwd(), "dist", "reels");
  fs.mkdirSync(outDir, { recursive: true });

  await preserveExistingLiveAssets(outDir);
  await publishDay1PaddingCareMaster(outDir);
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
