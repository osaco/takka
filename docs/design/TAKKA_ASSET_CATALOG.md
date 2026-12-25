# Takka — Asset Catalog

All new artwork for the redesign is local, original image-generation output processed into
production WebP files. Nothing references a missing or remote file. No tracking or remote
runtime request was added.

Machine-readable manifest: `game/public/world/manifest.json` (chapter entries mirrored in
`game/public/art/manifest.json`).

## Production assets

| Asset ID | Path | Category | Size | Bytes | Usage | Style note |
| --- | --- | --- | --- | --- | --- | --- |
| `art-chapter-crystal-bridge` | `art/crystal-bridge.webp` | environment | 1184×880 | 56,932 | Chapter 1 painting (hero fallback, thumbnails, stage scenes) | Glossy pink/lavender crystal bridge over turquoise river, cyan sky |
| `art-chapter-lantern-library` | `art/lantern-library.webp` | environment | 1184×880 | 80,018 | Chapter 2 painting | Glossy library, warm lanterns, deep blue/purple walls |
| `art-chapter-sky-garden` | `art/sky-garden.webp` | environment | 1184×880 | 76,258 | Chapter 3 painting | Glossy floating green islands, yellow path, clouds |
| `world-hero-keyart` | `world/hero-keyart.webp` | environment | 1280×691 | 67,392 | Home hero banner and splash background | Mowja on the rainbow crystal bridge, open sky, stars |
| `world-mowja-idle` | `world/mowja-idle.webp` | character | 239×400 | 22,342 | Home brand logo | Mowja standing, transparent |
| `world-mowja-celebrating` | `world/mowja-celebrating.webp` | character | 343×400 | 26,288 | Splash main figure | Mowja jumping/celebrating, transparent |
| `world-mowja-thinking` | `world/mowja-thinking.webp` | character | 229×400 | 21,900 | Splash side figure | Mowja thinking, transparent |
| `world-mowja-encouraging` | `world/mowja-encouraging.webp` | character | 296×400 | 24,394 | Splash side figure | Mowja waving, transparent |
| `world-empty-map` | `world/empty-map.webp` | illustration | 553×520 | 54,790 | Home first-run welcome card | Mowja with treasure map and lantern, transparent |
| `world-reward-trophy` | `world/reward-trophy.webp` | illustration | 395×480 | 40,698 | Chest reward reveal at full stage | Gold trophy, stars, gems, transparent |
| `world-emblem-cloud` | `world/emblem-cloud.webp` | illustration | 407×420 | 34,286 | Splash emblem | Mowja on cloud with stars, transparent |

Total new/processed payload: about 500 KB across 11 files.

### Replaced legacy chapter files
The three chapter paintings in `game/public/art/` were replaced with the new glossy paintings
(previous sizes 1440×960). `art/manifest.json` was updated with the new width, height, byte
count, SHA-256 and origin note. Legacy runtime outside `game/` was not modified.

### Preserved asset families
- 14 poses × 4 heroes in `game/public/characters/` (rig sprites) — unchanged.
- Icons, stages, chests, shop art, room art, mini-game SVG scenes, audio — unchanged.
- Chapter/character/object SVG rigs in `src/Character.tsx`, `src/ObjectArt.tsx` — logic unchanged.

## Original icon family

`game/src/design/WorldIcon.tsx` adds a new, original glossy circular icon family:

- Names: `home`, `map`, `games`, `shop`, `family`, `back`, `star`, `lock`, `check`, `sound`, `heart`, `gear`.
- Geometry: 48×48 viewBox; cream → white → colored orb; top gloss ellipse; 3.2 px rounded white glyph stroke at 0.72 scale; same padding on every icon.
- Tones: blue, green, orange, pink, purple, gold, red.
- Used in the bottom navigation, quick destination cards, and back-to-adventure control.
- Unique gradient IDs per instance via `useId()` so multiple icons render correctly on one screen.

## Generation workflow

1. Style lock from the references: glossy hyper-casual 3D cartoon, saturated candy colors, chunky shapes, soft shadows, no text/letters/watermark.
2. Batch generation with `generate_image`:
   - hero key art 16:9,
   - three chapter paintings 4:3,
   - one 2×2 Mowja pose sheet (idle, celebrating, thinking, encouraging) on flat magenta,
   - three single vignettes on flat magenta (empty map, reward trophy, cloud emblem).
3. One generation (Sky Garden) returned "busy"; it was retried once and succeeded. No asset was faked.

## Processing workflow

Script: `game/tools/process-world-assets.py` (Python 3.13 + Pillow + numpy).

1. **Backgrounds:** resize longest edge to 1280 px with Lanczos, save WebP quality 82, method 6.
2. **Cutouts:**
   - Sample the magenta backdrop from the four 16×16 corner patches.
   - Build an outer gate from color distance to the sampled backdrop plus a strong-magenta test.
   - Flood-fill the gate from every border pixel (protects the enclosed purple scarf and gems).
   - Find enclosed magenta pockets (lantern glass, trophy handles), keep regions ≥ 250 px, protect small purple gems.
   - Invert to alpha, erode one pixel, feather with a 0.7 px blur.
   - Despill only the 2 px rim that touches the keyed area (pull red/blue toward green by 70%).
   - Crop to the alpha bounding box + 6 px padding, resize height (400–520 px), save WebP quality 88 with alpha quality 92.
3. **Sheet split:** 2×2 grid cells (512×512 each) keyed independently.
4. **Manifest:** write dimensions, bytes, SHA-256, usage and style note; sync `art/manifest.json`.

Manual verification: processed cutouts were opened and inspected for clean edges, preserved scarf color, transparent trophy handles and lantern glass, and no cut-off details. WebP files render crisp at mobile and desktop sizes.

## Runtime integration map

| File | Integration |
| --- | --- |
| `game/src/App.tsx` | Home hero uses `Landscape variant="hero"`, brand logo uses `mowja-idle`, welcome card uses `empty-map`, bottom nav uses `WorldIcon` |
| `game/src/Art.tsx` | New `variant="hero"` source selection; updated chapter alt text |
| `game/src/SplashLoader.tsx` | Emblem cloud + three key-art Mowja poses; orange primary skip button |
| `game/src/ChestModal.tsx` | Reward trophy appears when all rewards are revealed |
| `game/src/main.tsx` | Preloads new hero/emblem/idle art with existing art |
| `game/index.html` | Sky theme color, background, hero preload |
| `game/src/design/takka-world.css` | Startup float/pop/shine motion on new illustrations |

## Checks performed

- Every path referenced in TSX/CSS exists in `game/public/` (hero, emblem, sprites, trophy, empty state, chapter paintings).
- `vite build` copies `public/world/*` into `dist/world/`; built app loaded over local HTTP during screenshot runs.
- Arabic alt text updated for chapter paintings; decorative cutouts use empty alt and `aria-hidden` where appropriate.

## Limitations

- The generated Mowja key art is a glossy 3D interpretation of the mascot; the in-lesson character rig remains the existing watercolor SVG rigs. Both share the same colors and accessories, but the finish differs.
- Cutout edges were keyed from a flat magenta background; tiny residual magenta flecks can exist inside complex glass highlights at extreme zoom.
- No additional generated backgrounds exist for the seven non-connected stages outside the three connected chapters; those stages reuse the three chapter paintings by chapter mapping.
- Animations are CSS only; there are no sprite animations for the new key art.
