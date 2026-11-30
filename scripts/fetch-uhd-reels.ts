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
  primaryName: string;
  legacyAliasName: string;
  totalBytes: number;
  totalSha256: string;
  bgmTitle: string;
  slices: DriveSliceSpec[];
}

const DEC2026_REMASTERED_REELS: SlicedReelSpec[] = [
  {
    primaryName: "dec2026_main_reel_bgm02_uhd_60fps.mp4",
    legacyAliasName: "dec2026_main_reel_uhd_60fps.mp4",
    totalBytes: 16599446,
    totalSha256: "2f2e824b642bbff73e74a0c73377f011a3415cd8c619f6eeafd5914febaba4c8",
    bgmTitle: "02_Kinetic_Stomp_132bpm (Lyria 3.5 Zero-Vocal Master)",
    slices: [
      {
        driveId: "1d2TQAsK8GRe3clcXFBvHJW9grCSxme9k",
        expectedBytes: 5800000,
        expectedSha: "778dc8bfbf974e25c100713fd2a72dadde5e7cf6bae10a1066e4fdc42beec909",
      },
      {
        driveId: "1tMnU3gQf2SiVaJHDgONs3xz8bLaMiToe",
        expectedBytes: 5800000,
        expectedSha: "e0b930291c753237af928bdbb56b03176e3bed7bd53029a5eccccc8500fcfdb7",
      },
      {
        driveId: "1qyvRiDWkm_EKsNszxJlU8bmRUr-_qYmA",
        expectedBytes: 4999446,
        expectedSha: "b413b3a8a5ef0d517a9bf884d61adfe0cde18d4ded093a554ab9695492cebf27",
      },
    ],
  },
  {
    primaryName: "dec2026_sub_reel_bgm04_uhd_60fps.mp4",
    legacyAliasName: "dec2026_sub_reel_uhd_60fps.mp4",
    totalBytes: 16577353,
    totalSha256: "d67a3cf1981ad906b2164fc2c082abbd026c1c287701a386865070dc9cdff64f",
    bgmTitle: "04_Soft_Acoustic_98bpm (Lyria 3.5 Zero-Vocal Master)",
    slices: [
      {
        driveId: "1uaT2yV4hSztUr7JHGD_JwpaNzakeLeo6",
        expectedBytes: 5800000,
        expectedSha: "c1df8fe1f90821382215b26891c942102e99fd9abc68bd56ed8982a1859f8303",
      },
      {
        driveId: "1nSatsU4Bm2rL5OaglWRW5zOXvc8wMXyV",
        expectedBytes: 5800000,
        expectedSha: "6ec84d1c3b59ffe2cd975f47cb1d510ca611e21be266b59c7641cb0f53e54f8b",
      },
      {
        driveId: "1Bh-nvbQiazn-Li5-T99d8HtoSg4eIfmQ",
        expectedBytes: 4977353,
        expectedSha: "be84af84b670a6542c27c81141503fa24ae89fa02a9a304704940a78aaacd8e0",
      },
    ],
  },
];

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
    "dec2026_main_img1_4x5.png",
    "dec2026_main_img2_4x5.png",
    "dec2026_sub_img1_4x5.png",
    "dec2026_main_cover_9x16.png",
    "dec2026_sub_cover_9x16.png",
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

async function publishRemasteredDec2026Reels(outDir: string): Promise<void> {
  const published: Record<string, { bytes: number; sha256: string; bgm: string }> = {};
  for (const spec of DEC2026_REMASTERED_REELS) {
    const buffers: Buffer[] = [];
    for (let i = 0; i < spec.slices.length; i++) {
      const s = spec.slices[i];
      const b = await downloadDriveFile(s.driveId, s.expectedBytes, s.expectedSha);
      buffers.push(b);
      console.log(`Fetched ${spec.primaryName} slice #${i} (${b.length} bytes)`);
    }
    const fullMp4 = Buffer.concat(buffers);
    const fullSha = crypto.createHash("sha256").update(fullMp4).digest("hex");
    if (fullMp4.length !== spec.totalBytes || fullSha !== spec.totalSha256) {
      throw new Error(
        `Integrity mismatch on ${spec.primaryName}: got bytes=${fullMp4.length} sha=${fullSha}, expected bytes=${spec.totalBytes} sha=${spec.totalSha256}`
      );
    }
    fs.writeFileSync(path.join(outDir, spec.primaryName), fullMp4);
    fs.writeFileSync(path.join(outDir, spec.legacyAliasName), fullMp4);
    published[spec.primaryName] = { bytes: fullMp4.length, sha256: fullSha, bgm: spec.bgmTitle };
    console.log(`Published ${spec.primaryName} (${fullMp4.length} bytes, sha256=${fullSha})`);
  }

  fs.writeFileSync(
    path.join(outDir, "dec2026_bgm_v2_status.json"),
    JSON.stringify(
      {
        ok: true,
        grade: "UHD_60FPS_LOSSLESS_LYRIA35_ZERO_VOCAL",
        reels: published,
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
  await publishRemasteredDec2026Reels(outDir);
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
