"""Process generated master images into production Takka world assets.

Source masters live in game/.asset-tmp (not committed). The script:
  1. crops and resizes backgrounds, then writes optimized WebP into public/art and public/world
  2. keys out the flat magenta backdrop of illustration masters (flood fill from the border)
  3. crops transparent assets, despills magenta edges and writes WebP with alpha
  4. writes public/world/manifest.json

Run from game/:  python tools/process-world-assets.py
"""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

from collections import deque

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / ".asset-tmp"
ART = ROOT / "public" / "art"
OUT = ROOT / "public" / "world"
OUT.mkdir(parents=True, exist_ok=True)

entries: list[dict] = []


def sha(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def save_webp(image: Image.Image, path: Path, quality: int = 84) -> dict:
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, "WEBP", quality=quality, method=6, alpha_quality=92)
    return {
        "width": image.width,
        "height": image.height,
        "bytes": path.stat().st_size,
        "sha256": sha(path),
    }


def background(src: str, dest: Path, max_w: int, entry_id: str, usage: str, category: str) -> None:
    image = Image.open(SRC / src).convert("RGB")
    if image.width > max_w:
        image = image.resize((max_w, round(image.height * max_w / image.width)), Image.LANCZOS)
    info = save_webp(image, dest, 82)
    entries.append({
        "id": entry_id,
        "path": dest.relative_to(ROOT / "public").as_posix(),
        "category": category,
        **info,
        "format": "webp",
        "usage": usage,
        "style": "Glossy hyper-casual game painting, saturated cyan/emerald/orange palette.",
    })
    print(f"background {entry_id}: {info['width']}x{info['height']} {info['bytes'] // 1024} KB")


def key_magenta(image: Image.Image) -> Image.Image:
    """Remove the flat magenta backdrop plus enclosed magenta holes (lantern glass, trophy handles)."""
    rgb = image.convert("RGB")
    w, h = rgb.size
    arr = np.asarray(rgb, dtype=np.int16)
    # backdrop from the four corners
    corners = np.concatenate([
        arr[:16, :16].reshape(-1, 3), arr[:16, -16:].reshape(-1, 3),
        arr[-16:, :16].reshape(-1, 3), arr[-16:, -16:].reshape(-1, 3),
    ])
    bg = np.median(corners, axis=0)
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    dist = np.sqrt((r - bg[0]) ** 2 + (g - bg[1]) ** 2 + (b - bg[2]) ** 2)
    magenta_strong = (np.minimum(r, b) - g > 100) & (np.abs(r - b) < 45)

    outer_gate = (dist < 95) | magenta_strong
    hole_gate = (dist < 55) | ((np.minimum(r, b) - g > 130) & (np.abs(r - b) < 30))

    def flood(mask: np.ndarray, seeds: list[tuple[int, int]]) -> np.ndarray:
        seen = np.zeros_like(mask, dtype=bool)
        queue: deque[tuple[int, int]] = deque()
        for sx, sy in seeds:
            if mask[sy, sx] and not seen[sy, sx]:
                seen[sy, sx] = True
                queue.append((sx, sy))
        while queue:
            x, y = queue.popleft()
            for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if 0 <= nx < w and 0 <= ny < h and mask[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = True
                    queue.append((nx, ny))
        return seen

    seeds = [(x, 0) for x in range(w)] + [(x, h - 1) for x in range(w)] + [(0, y) for y in range(h)] + [(w - 1, y) for y in range(h)]
    outer = flood(outer_gate, seeds)

    # enclosed keyed holes: large magenta pockets only (protect small purple gems)
    holes = np.zeros((h, w), dtype=bool)
    visited = np.zeros((h, w), dtype=bool)
    candidates = hole_gate & ~outer & ~visited
    ys, xs = np.nonzero(candidates)
    for sx, sy in zip(xs.tolist(), ys.tolist()):
        if visited[sy, sx]:
            continue
        region = flood(candidates, [(sx, sy)])
        visited |= region
        if region.sum() >= 250:
            holes |= region

    alpha_arr = np.where(outer | holes, 0, 255).astype(np.uint8)
    alpha_img = Image.fromarray(alpha_arr, mode="L").filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
    alpha = np.asarray(alpha_img, dtype=np.uint8)

    # despill only the 2px rim that touches the keyed area
    solid = alpha > 0
    rim = alpha < 250
    rim_img = Image.fromarray(rim.astype(np.uint8) * 255, mode="L").filter(ImageFilter.MaxFilter(5))
    rim = np.asarray(rim_img) > 0
    out = arr.copy()
    spill = rim & (np.minimum(r, b) - g > 40) & (np.abs(r - b) < 60) & solid
    out[..., 0] = np.where(spill, g + ((r - g) * 0.3).astype(np.int16), r)
    out[..., 2] = np.where(spill, g + ((b - g) * 0.3).astype(np.int16), b)

    result = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), mode="RGB").convert("RGBA")
    result.putalpha(alpha_img)
    return result


def cutout(src: str, dest: Path, entry_id: str, usage: str, height: int, crop_box: tuple[float, float, float, float] | None = None) -> None:
    image = Image.open(SRC / src).convert("RGB")
    if crop_box:
        w, h = image.size
        image = image.crop((int(crop_box[0] * w), int(crop_box[1] * h), int(crop_box[2] * w), int(crop_box[3] * h)))
    cut = key_magenta(image)
    bbox = cut.getbbox()
    if bbox:
        pad = 6
        left, top, right, bottom = bbox
        cut = cut.crop((max(0, left - pad), max(0, top - pad), min(cut.width, right + pad), min(cut.height, bottom + pad)))
    if cut.height > height:
        cut = cut.resize((round(cut.width * height / cut.height), height), Image.LANCZOS)
    info = save_webp(cut, dest, 88)
    entries.append({
        "id": entry_id,
        "path": dest.relative_to(ROOT / "public").as_posix(),
        "category": "character" if "mowja" in entry_id else "illustration",
        **info,
        "format": "webp",
        "transparent": True,
        "usage": usage,
        "style": "Glossy hyper-casual 3D cartoon, mint turtle with purple scarf and brown satchel.",
    })
    print(f"cutout {entry_id}: {info['width']}x{info['height']} {info['bytes'] // 1024} KB")


def main() -> None:
    # --- environments (replace legacy storybook paintings inside game/) ---
    background("bridge.jpg", ART / "crystal-bridge.webp", 1280, "art-chapter-crystal-bridge", "Crystal Bridge chapter key art", "environment")
    background("library.jpg", ART / "lantern-library.webp", 1280, "art-chapter-lantern-library", "Lantern Library chapter key art", "environment")
    background("garden.jpg", ART / "sky-garden.webp", 1280, "art-chapter-sky-garden", "Sky Garden chapter key art", "environment")
    background("hero.jpg", OUT / "hero-keyart.webp", 1280, "world-hero-keyart", "Home hero banner backdrop", "environment")

    # --- key art cutouts ---
    sheet = Image.open(SRC / "sheet.jpg").convert("RGB")
    w, h = sheet.size
    cells = {
        "idle": (0.0, 0.0, 0.5, 0.5),
        "celebrating": (0.5, 0.0, 1.0, 0.5),
        "thinking": (0.0, 0.5, 0.5, 1.0),
        "encouraging": (0.5, 0.5, 1.0, 1.0),
    }
    for pose, box in cells.items():
        cell = sheet.crop((int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h)))
        cell_path = SRC / f"_cell-{pose}.png"
        cell.save(cell_path)
        cutout(cell_path.name, OUT / f"mowja-{pose}.webp", f"world-mowja-{pose}", f"Mowja key art pose: {pose}", 400)

    cutout("empty.jpg", OUT / "empty-map.webp", "world-empty-map", "Empty state and welcome illustration: Mowja with map and lantern", 520)
    cutout("reward.jpg", OUT / "reward-trophy.webp", "world-reward-trophy", "Reward, stage stamp and achievement illustration", 480)
    cutout("emblem.jpg", OUT / "emblem-cloud.webp", "world-emblem-cloud", "Splash and home brand emblem: Mowja on cloud with stars", 420)

    manifest = {
        "version": 2,
        "theme": "Takka glossy storybook world",
        "generatedFrom": "Original image-generation output, processed with tools/process-world-assets.py",
        "assets": sorted(entries, key=lambda item: item["id"]),
    }
    (OUT / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")

    # keep chapter manifest in sync
    art_manifest_path = ART / "manifest.json"
    if art_manifest_path.exists():
        art_manifest = json.loads(art_manifest_path.read_text(encoding="utf-8"))
        by_file = {e["path"].split("/")[-1]: e for e in entries if e["category"] == "environment" and e["path"].startswith("art/")}
        for item in art_manifest.get("landscapes", []):
            fresh = by_file.get(item["file"])
            if fresh:
                item["width"] = fresh["width"]
                item["height"] = fresh["height"]
                item["bytes"] = fresh["bytes"]
                item["sha256"] = fresh["sha256"]
                item["origin"] = "Original image-generation output, processed by tools/process-world-assets.py"
        art_manifest_path.write_text(json.dumps(art_manifest, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"wrote {len(entries)} assets")


if __name__ == "__main__":
    main()
