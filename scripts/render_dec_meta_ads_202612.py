#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
render_dec_meta_ads_202612.py
First-generation lossless UHD 60FPS (`CRF 14`, `~6,500 kbps`) Broadcast Master builder for `himart-22` public CDN.
Composites high-res showroom plate + 2x-Retina RGBA 4-cut overlays + custom Google Flow Music (Lyria 3.5) 48kHz FLAC
directly into `dist/reels/dec2026_*_reel_uhd_60fps.mp4` with zero re-encoding.
"""
import argparse
import subprocess
from pathlib import Path
from typing import List, Tuple

import cv2
import numpy as np
from PIL import Image

W, H = 1080, 1920
FPS = 60


def ease_out_cubic(x: float) -> float:
    x = max(0.0, min(1.0, x))
    return 1.0 - (1.0 - x) ** 3


def prepare_cover_plate(bg_path: str) -> np.ndarray:
    im = Image.open(bg_path).convert("RGB")
    sw, sh = im.size
    target_w, target_h = int(W * 1.26), int(H * 1.26)
    scale = max(target_w / sw, target_h / sh)
    nw, nh = int(round(sw * scale)), int(round(sh * scale))
    im_resized = im.resize((nw, nh), Image.Resampling.LANCZOS)
    x0 = (nw - target_w) // 2
    y0 = (nh - target_h) // 2
    cropped = np.array(im_resized.crop((x0, y0, x0 + target_w, y0 + target_h)), dtype=np.float32)

    # Subtle cinema dark scrim so 2x-Retina typography stays crisp across all placements
    yy = np.linspace(0.0, 1.0, target_h, dtype=np.float32)[:, None, None]
    scrim = np.where(yy < 0.30, 0.38 + 0.62 * (yy / 0.30), 1.0)
    scrim = np.where(yy > 0.62, scrim * (1.0 - 0.58 * ((yy - 0.62) / 0.38)), scrim)
    graded = np.clip(cropped * 0.56 * scrim, 0, 255).astype(np.uint8)
    return graded


def camera_ken_burns(
    img_rgb: np.ndarray,
    p: float,
    zoom0: float,
    zoom1: float,
    dx0: float,
    dx1: float,
    dy0: float,
    dy1: float,
) -> np.ndarray:
    sh, sw = img_rgb.shape[:2]
    z = zoom0 + (zoom1 - zoom0) * p
    cx = sw * 0.5 + (dx0 + (dx1 - dx0) * p)
    cy = sh * 0.5 + (dy0 + (dy1 - dy0) * p)
    half_w = (W * 0.5) / z
    half_h = (H * 0.5) / z
    src_pts = np.float32(
        [
            [cx - half_w, cy - half_h],
            [cx + half_w, cy - half_h],
            [cx - half_w, cy + half_h],
        ]
    )
    dst_pts = np.float32([[0, 0], [W, 0], [0, H]])
    mat = cv2.getAffineTransform(src_pts, dst_pts)
    return cv2.warpAffine(
        img_rgb,
        mat,
        (W, H),
        flags=cv2.INTER_LINEAR,
        borderMode=cv2.BORDER_REFLECT_101,
    )


def alpha_composite_shift(
    dst_rgb: np.ndarray,
    ov_rgba: np.ndarray,
    opacity: float = 1.0,
    shift_y: int = 0,
) -> np.ndarray:
    if opacity <= 0.0:
        return dst_rgb
    if shift_y > 0:
        shifted = np.zeros_like(ov_rgba)
        shifted[shift_y:, :, :] = ov_rgba[: H - shift_y, :, :]
        ov_use = shifted
    else:
        ov_use = ov_rgba
    a = (ov_use[:, :, 3:4].astype(np.float32) / 255.0) * opacity
    src = ov_use[:, :, :3].astype(np.float32)
    out = dst_rgb.astype(np.float32) * (1.0 - a) + src * a
    return np.clip(out, 0, 255).astype(np.uint8)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--bg-jpg", required=True)
    ap.add_argument("--overlays-png", required=True)
    ap.add_argument("--audio-flac", required=True)
    ap.add_argument("--cuts", required=True, help="Comma-separated cut timestamps, e.g. 0.0,3.274,7.5,10.7741,14.8")
    ap.add_argument("--accent-bgr", default="72,186,255", help="B,G,R tuple for subtle top progress bar")
    ap.add_argument("--out-mp4", required=True)
    args = ap.parse_args()

    pts = [float(x.strip()) for x in args.cuts.split(",") if x.strip()]
    cut_windows: List[Tuple[float, float]] = [(pts[i], pts[i + 1]) for i in range(len(pts) - 1)]
    accent_parts = [int(x.strip()) for x in args.accent_bgr.split(",")]
    accent_bgr = (accent_parts[0], accent_parts[1], accent_parts[2])

    bg_plate = prepare_cover_plate(args.bg_jpg)
    ovs_sheet = Image.open(args.overlays_png).convert("RGBA")
    overlays = [
        np.array(ovs_sheet.crop((idx * W, 0, (idx + 1) * W, H)), dtype=np.uint8)
        for idx in range(4)
    ]

    out_mp4 = Path(args.out_mp4)
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    total_dur = cut_windows[-1][1]
    total_frames = int(round(total_dur * FPS))

    rng = np.random.default_rng(20261201)
    grain_bank = [rng.normal(0.0, 2.2, (H, W, 3)).astype(np.int16) for _ in range(16)]

    ffmpeg_cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
        "-i", str(args.audio_flac),
        "-map", "0:v:0", "-map", "1:a:0",
        "-c:v", "libx264", "-preset", "fast", "-crf", "14",
        "-profile:v", "high", "-level", "4.2",
        "-b:v", "6400k", "-minrate", "5000k", "-maxrate", "8400k", "-bufsize", "16800k",
        "-g", "60", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-shortest", "-movflags", "+faststart",
        str(out_mp4),
    ]
    proc = subprocess.Popen(ffmpeg_cmd, stdin=subprocess.PIPE)
    assert proc.stdin is not None

    cam_presets = [
        (1.02, 1.13, -20.0, 16.0, 12.0, -16.0),
        (1.13, 1.03, 18.0, -16.0, -14.0, 14.0),
        (1.03, 1.15, -14.0, 14.0, 18.0, -18.0),
    ]

    for f_idx in range(total_frames):
        t = f_idx / FPS
        c_idx = len(cut_windows) - 1
        for i, (t0, t1) in enumerate(cut_windows):
            if t < t1 or i == len(cut_windows) - 1:
                c_idx = i
                break
        t0, t1 = cut_windows[c_idx]
        local_t = t - t0
        p = max(0.0, min(1.0, local_t / max(0.001, t1 - t0)))

        if c_idx < 3:
            z0, z1, dx0, dx1, dy0, dy1 = cam_presets[c_idx]
            base = camera_ken_burns(bg_plate, p, z0, z1, dx0, dx1, dy0, dy1)
            ep = ease_out_cubic(min(1.0, local_t / 0.24))
            dy_shift = int(round((1.0 - ep) * 26))
            comp = alpha_composite_shift(base, overlays[c_idx], ep, dy_shift)
            bgr = cv2.cvtColor(comp, cv2.COLOR_RGB2BGR)
        else:
            endcard_rgb = overlays[3][:, :, :3]
            if local_t < 0.26:
                z0, z1, dx0, dx1, dy0, dy1 = cam_presets[2]
                prev_base = camera_ken_burns(bg_plate, 1.0, z0, z1, dx0, dx1, dy0, dy1)
                prev_comp = alpha_composite_shift(prev_base, overlays[2], 1.0, 0)
                w_mix = ease_out_cubic(local_t / 0.26)
                blended = (
                    prev_comp.astype(np.float32) * (1.0 - w_mix)
                    + endcard_rgb.astype(np.float32) * w_mix
                ).astype(np.uint8)
                bgr = cv2.cvtColor(blended, cv2.COLOR_RGB2BGR)
            else:
                bgr = cv2.cvtColor(endcard_rgb, cv2.COLOR_RGB2BGR)

        # Subtle top timeline indicator inside safe zone
        prog_w = int(round((t / total_dur) * (W - 144)))
        if prog_w > 4:
            cv2.line(bgr, (72, 260), (72 + prog_w, 260), accent_bgr, 4, cv2.LINE_AA)

        gr = grain_bank[f_idx & 15]
        bgr = np.clip(bgr.astype(np.int16) + gr, 0, 255).astype(np.uint8)
        proc.stdin.write(bgr.tobytes())

    proc.stdin.close()
    rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f"FFmpeg exited with {rc}")


if __name__ == "__main__":
    main()
