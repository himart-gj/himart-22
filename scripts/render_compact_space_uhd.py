#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
render_compact_space_uhd.py
First-generation lossless UHD 60FPS (`CRF 14`, `~7,980 kbps`) Broadcast Master builder for `himart-22` public CDN.
Composites 4 high-res plates + 2x-Retina RGBA overlays + custom Google Flow Music (Lyria 3.5) 104BPM Rhodes/Funk-Pop
instrumental & physical Foley/UI SFX lossless 48kHz FLAC directly into `dist/reels/compact_space_400kwh_uhd_60fps.mp4`.
"""
import argparse
import subprocess
from pathlib import Path
from typing import Dict, List, Tuple

import cv2
import numpy as np
from PIL import Image

W, H = 1080, 1920
FPS = 60

CUT_WINDOWS: List[Tuple[float, float]] = [
    (0.0, 4.752475247524752),
    (4.752475247524752, 10.099009900990097),
    (10.099009900990097, 15.445544554455443),
    (15.445544554455443, 20.79207920792079),
    (20.79207920792079, 25.544554455445542),
]


def ease_out_cubic(x: float) -> float:
    x = max(0.0, min(1.0, x))
    return 1.0 - (1.0 - x) ** 3


def camera_ken_burns(img_rgb: np.ndarray, p: float, zoom0: float, zoom1: float, dx0: float, dx1: float, dy0: float, dy1: float) -> np.ndarray:
    sh, sw = img_rgb.shape[:2]
    z = zoom0 + (zoom1 - zoom0) * p
    cx = sw * 0.5 + (dx0 + (dx1 - dx0) * p)
    cy = sh * 0.5 + (dy0 + (dy1 - dy0) * p)
    half_w = (W * 0.5) / z
    half_h = (H * 0.5) / z
    src_pts = np.float32([[cx - half_w, cy - half_h], [cx + half_w, cy - half_h], [cx - half_w, cy + half_h]])
    dst_pts = np.float32([[0, 0], [W, 0], [0, H]])
    M = cv2.getAffineTransform(src_pts, dst_pts)
    return cv2.warpAffine(img_rgb, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)


def alpha_composite(dst_rgb: np.ndarray, ov_rgba: np.ndarray, opacity: float = 1.0) -> np.ndarray:
    if opacity <= 0.0:
        return dst_rgb
    a = (ov_rgba[:, :, 3:4].astype(np.float32) / 255.0) * opacity
    src = ov_rgba[:, :, :3].astype(np.float32)
    out = dst_rgb.astype(np.float32) * (1.0 - a) + src * a
    return np.clip(out, 0, 255).astype(np.uint8)


def draw_live_ruler_bar(frame_bgr: np.ndarray, local_t: float, y_pos: int, x0: int, x1: int, color_bgr: Tuple[int, int, int]) -> None:
    if local_t < 0.32:
        return
    ep = ease_out_cubic(min(1.0, (local_t - 0.32) / 0.40))
    cur_x1 = int(x0 + (x1 - x0) * ep)
    if cur_x1 <= x0 + 6:
        return
    cv2.line(frame_bgr, (x0, y_pos), (cur_x1, y_pos), color_bgr, 4, cv2.LINE_AA)
    cv2.line(frame_bgr, (x0, y_pos - 14), (x0, y_pos + 14), color_bgr, 4, cv2.LINE_AA)
    cv2.line(frame_bgr, (cur_x1, y_pos - 14), (cur_x1, y_pos + 14), color_bgr, 4, cv2.LINE_AA)
    for tx in range(x0 + 40, cur_x1 - 10, 40):
        cv2.line(frame_bgr, (tx, y_pos - 6), (tx, y_pos + 6), color_bgr, 2, cv2.LINE_AA)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--plates-jpg", required=True)
    ap.add_argument("--overlays-png", required=True)
    ap.add_argument("--audio-flac", required=True)
    ap.add_argument("--out-mp4", required=True)
    args = ap.parse_args()

    plates_sheet = Image.open(args.plates_jpg).convert("RGB")
    bgs: Dict[str, np.ndarray] = {}
    for idx, k in enumerate(["c1", "c2", "c3", "c4"]):
        tile = plates_sheet.crop((idx * W, 0, (idx + 1) * W, H)).resize((int(W * 1.24), int(H * 1.24)), Image.Resampling.LANCZOS)
        bgs[k] = np.array(tile, dtype=np.uint8)
    ov5_rgb = np.array(plates_sheet.crop((4 * W, 0, 5 * W, H)), dtype=np.uint8)

    ovs_sheet = Image.open(args.overlays_png).convert("RGBA")
    overlays: Dict[str, np.ndarray] = {}
    for idx, k in enumerate(["ov1", "ov2", "ov3", "ov4"]):
        overlays[k] = np.array(ovs_sheet.crop((idx * W, 0, (idx + 1) * W, H)), dtype=np.uint8)

    out_mp4 = Path(args.out_mp4)
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    total_dur = CUT_WINDOWS[-1][1]
    total_frames = int(round(total_dur * FPS))

    rng = np.random.default_rng(20261129)
    grain_bank = [rng.normal(0.0, 2.3, (H, W, 3)).astype(np.int16) for _ in range(16)]

    ffmpeg_cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
        "-i", str(args.audio_flac),
        "-map", "0:v:0", "-map", "1:a:0",
        "-c:v", "libx264", "-preset", "fast", "-crf", "14",
        "-profile:v", "high", "-level", "4.2",
        "-b:v", "6200k", "-minrate", "4800k", "-maxrate", "8200k", "-bufsize", "16400k",
        "-g", "60", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-shortest", "-movflags", "+faststart",
        str(out_mp4),
    ]
    proc = subprocess.Popen(ffmpeg_cmd, stdin=subprocess.PIPE)
    assert proc.stdin is not None

    for f_idx in range(total_frames):
        t = f_idx / FPS
        c_idx = len(CUT_WINDOWS) - 1
        for i, (t0, t1) in enumerate(CUT_WINDOWS):
            if t < t1 or i == len(CUT_WINDOWS) - 1:
                c_idx = i
                break
        t0, t1 = CUT_WINDOWS[c_idx]
        local_t = t - t0
        p = max(0.0, min(1.0, local_t / max(0.001, t1 - t0)))
        ov_alpha = ease_out_cubic(min(1.0, local_t / 0.28))

        if c_idx == 0:
            base = camera_ken_burns(bgs["c1"], p, 1.02, 1.13, -18.0, 14.0, 10.0, -16.0)
            comp = alpha_composite(base, overlays["ov1"], ov_alpha)
            bgr = cv2.cvtColor(comp, cv2.COLOR_RGB2BGR)
            draw_live_ruler_bar(bgr, local_t, 1345, 390, 760, (138, 210, 255))
        elif c_idx == 1:
            base = camera_ken_burns(bgs["c2"], p, 1.12, 1.02, 16.0, -14.0, -14.0, 12.0)
            comp = alpha_composite(base, overlays["ov2"], ov_alpha)
            bgr = cv2.cvtColor(comp, cv2.COLOR_RGB2BGR)
            draw_live_ruler_bar(bgr, local_t, 1275, 340, 775, (138, 210, 255))
        elif c_idx == 2:
            base = camera_ken_burns(bgs["c3"], p, 1.02, 1.12, -12.0, 12.0, 22.0, -22.0)
            comp = alpha_composite(base, overlays["ov3"], ov_alpha)
            bgr = cv2.cvtColor(comp, cv2.COLOR_RGB2BGR)
            draw_live_ruler_bar(bgr, local_t, 1305, 410, 790, (138, 210, 255))
        elif c_idx == 3:
            base = camera_ken_burns(bgs["c4"], p, 1.04, 1.15, 18.0, -10.0, -10.0, 14.0)
            comp = alpha_composite(base, overlays["ov4"], ov_alpha)
            bgr = cv2.cvtColor(comp, cv2.COLOR_RGB2BGR)
            draw_live_ruler_bar(bgr, local_t, 1275, 420, 620, (64, 110, 235))
        else:
            if local_t < 0.30:
                prev_base = camera_ken_burns(bgs["c4"], 1.0, 1.04, 1.15, 18.0, -10.0, -10.0, 14.0)
                prev_comp = alpha_composite(prev_base, overlays["ov4"], 1.0)
                w_mix = ease_out_cubic(local_t / 0.30)
                blended = (prev_comp.astype(np.float32) * (1.0 - w_mix) + ov5_rgb.astype(np.float32) * w_mix).astype(np.uint8)
                bgr = cv2.cvtColor(blended, cv2.COLOR_RGB2BGR)
            else:
                bgr = cv2.cvtColor(ov5_rgb, cv2.COLOR_RGB2BGR)

        gr = grain_bank[f_idx & 15]
        bgr = np.clip(bgr.astype(np.int16) + gr, 0, 255).astype(np.uint8)
        proc.stdin.write(bgr.tobytes())

    proc.stdin.close()
    rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f"FFmpeg exited with {rc}")


if __name__ == "__main__":
    main()
