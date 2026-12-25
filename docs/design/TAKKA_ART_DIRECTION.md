# Takka — Art Direction

This document is the visual source of truth for the redesigned Takka 2.0 client in `game/`.
It comes from the nine reference images supplied with the redesign brief and from the working
design tokens in `game/src/design/tokens.css`.

## 1. Reference analysis

The references are hyper-casual mobile game screens (a bubble-popper home, a word-puzzle home,
a match puzzle, a cloud-world progression map, a cat puzzle, a room/event hub, a path map).
Across all of them:

| Trait | What the references show | What Takka adopts |
| --- | --- | --- |
| Art direction | Bright, saturated, glossy 3D cartoon toy look. Everything reads as soft plastic or candy. | Glossy illustrations, toy buttons, candy palette. |
| Shapes | Very round. Pills, circles, squircle panels, no sharp corners. | Radii 14–42 px and full pills. |
| Depth | Every panel and button has a thick white/cream rim, a darker bottom lip and a soft drop shadow. | 3–5 px white borders, solid bottom lip, soft outer shadow. |
| Lighting | Strong top highlight, bright rim, dark underside, dominant light from above. | Gradient 1 light → mid → dark, inset white top highlight. |
| Materials | Glossy glass, plastic, jelly, painted wood, cloud fluff. | High-gloss gradients and floating clouds. |
| Outlines | Thick clean dark outlines on characters; white/cream rims on UI. | SVG icon strokes 3.2 px; white UI rims. |
| Color | Saturated cyan sky, candy green, orange, pink, purple, gold on a blue/violet sky. | Palette in section 2. |
| Characters | Big-headed, big-eyed, friendly animals with small bodies and simple poses. | Mowja keeps the mascot role; existing pose rigs stay intact. |
| Typography | Heavy rounded display letters with outlines and shadows, white on color. | Takka Baloo (Arabic + Latin) 800 weight, stacked text shadow. |
| Density | One primary action per screen; secondary icons in a row or corner. | One primary action per screen, max five bottom tabs. |
| Decoration | Clouds, stars, sparkles, confetti, soft glow rays. They sit behind content. | Decorative layers stay behind text and never carry meaning. |

## 2. Color system

Sampled and derived from the references. Tokens live in `game/src/design/tokens.css`.

### Sky and surfaces
| Token | HEX | Use |
| --- | --- | --- |
| `--tk-sky-top` | `#2499ee` | Top of the sky canvas, stage banner base |
| `--tk-sky-mid` | `#63c9ff` | Mid sky |
| `--tk-sky-low` | `#b9ecff` | Low sky / horizon |
| `--tk-navy` | `#14396d` | Main text on light surfaces |
| `--tk-navy-deep` | `#0c2952` | Headings on strong surfaces |
| `--tk-navy-soft` | `#2c5f9e` | Secondary text |
| `--tk-muted` | `#4d76a8` | Muted labels |
| `--tk-panel-top` | `#f2fcff` | Panel top highlight |
| `--tk-panel-mid` | `#bdeeff` | Panel mid |
| `--tk-panel-low` | `#74d2ff` | Panel bottom |
| `--tk-panel-line` | `#ffffff` | Panel and card rim |
| `--tk-panel-lip` | `#1e79c4` | Panel bottom lip |

### Action colors
| Meaning | Top | Mid | Bottom | Lip |
| --- | --- | --- | --- | --- |
| Primary (orange) | `#ffd84d` | `#ffa10d` | `#ff7a00` | `#c25500` |
| Secondary (green) | `#b6f05a` | `#63cc24` | `#3f9f0f` | `#2b7a08` |
| Calm / navigation (blue) | `#8fe3ff` | `#34b5f7` | `#158de0` | `#0d67ad` |
| Family / hearts (pink) | `#ffb1d6` | `#ff5da4` | `#e52e7d` | `#ad1a56` |
| Games / mystery (purple) | `#c3a2ff` | `#8e57ff` | `#6b38e0` | `#4a21a8` |
| Reward (gold) | `#fff08a` | `#ffc83d` | `#e79a00` | `#a86400` |

### Semantic
| Token | HEX | Use |
| --- | --- | --- |
| `--tk-success` | `#55c41a` | Correct feedback, completed nodes |
| `--tk-success-soft` | `#e8ffd4` | Success surfaces |
| `--tk-error` | `#ff4d42` | Wrong / close / destructive |
| `--tk-error-soft` | `#ffe6e2` | Error surfaces |
| `--tk-lock-top` / `--tk-lock-low` / `--tk-lock-ink` | `#c8d9ea` / `#8ea7c1` / `#4a6485` | Locked content |
| `--tk-disabled-top` / `--tk-disabled-low` / `--tk-disabled-ink` | `#e4eef6` / `#c2d4e3` / `#7790a8` | Disabled buttons |
| `--tk-cream-top` / `--tk-cream-low` | `#fffdf2` / `#ffeec2` | Card interior and button rims |

Legacy `--pa-*` variables are remapped to these tokens so older component rules stay on-palette.

## 3. Typography

- Family: `Takka Baloo` (`baloo-arabic.woff2` + `baloo-latin.woff2`, already local), fallback Tahoma / Segoe UI.
- Numerals: Arabic-Indic digits stay in UI copy and scores, as in the existing app.
- Scale: 0.78 / 0.9 / 1.05 / 1.3 / 1.7 / clamp(2rem–3.1rem).
- Weights: 700–800 only. No thin text for children.
- Display treatment: white text with a stacked dark blue shadow (`0 3px 0 #0d4a94` plus side shadows) on hero, stage banner and splash only.
- Body text on light panels is always `--tk-navy`; never white.
- Line height 1.6–1.85 for Arabic. Letter spacing stays 0 so Arabic shaping is not broken.
- RTL: text aligns `start`, icon-before-label patterns keep logical order, no forced direction flips on mixed math tokens.

## 4. Shape language

| Element | Shape |
| --- | --- |
| Page panel | 32–42 px radius, 4–5 px white border, glossy blue gradient, bottom lip |
| Card (chapter, node, product, quest) | 20–22 px radius, 3 px white border, cream/ice interior, 5 px bottom lip |
| Primary / secondary button | Full pill, 3–4 px cream rim, 5 px colored lip, inner top gloss |
| Icon button | Circle with cream ring, colored glossy orb, white glyph |
| Bottom navigation | Floating sky pill 34 px radius with 5 circular orb items |
| Badge / counter | Full pill, dark blue or gold gradient with white rim |
| Progress bar | Dark navy track with white rim, glossy green fill |
| Focus ring | 4 px cream + 7 px blue, never removed |

Avoid: square corners, thin 1 px borders, flat grey surfaces, glassmorphism blur on content, more than one heavy glow per card.

## 5. UI visual principles

1. One primary orange action per screen. Everything else is green, blue, white or an icon.
2. White rims separate layers from the sky. Dark bottom lips show pressability.
3. Text is dark navy on light surfaces and white-outlined on painted art.
4. Decorative art sits behind content or beside it. It never blocks a tap target.
5. Touch targets are at least 44×44 px; primary actions are 48–62 px tall.
6. Panels may be glossy, but content inside is calm: dark text on cream/ice.
7. No horizontal page overflow. Scroll strips are explicit and have visible ends.

## 6. Illustration rules

- Environment paintings: saturated cyan sky, rounded hills, glossy crystals or books, soft shadows, no text.
- Chapter art keeps one focal landmark and leaves one calm text zone.
- Cutout illustrations use flat magenta masters and are keyed to transparent WebP (`tools/process-world-assets.py`).
- Characters keep the established Takka design: Mowja the mint turtle with purple scarf and brown satchel; Nuqta the purple ink drop; Addoud the brass robot; Aamer.
- Key-art Mowja must match the rig: same colors, scarf, satchel and head shape.
- Utility art (activity tokens, teaching objects) uses simple solid silhouettes on light cards; backdrops are never used for counting tasks.

## 7. Character usage

- Hero / splash: Mowja key art (`world/mowja-*.webp`).
- In-lesson coach and room: the existing 14-pose SVG rig per hero (`src/Character.tsx`), unchanged to preserve progression and pose logic.
- Do not recolor a hero. Equipped skins and pets are drawn by the rig overlay.
- Celebratory poses are for success only; `encouraging` is for try-again; `thinking` is for hints.

## 8. Asset generation guidelines

- Style lock phrase for all prompts: "hyper-casual mobile game, glossy 3D cartoon, saturated candy colors, chunky rounded shapes, soft shadows, toy-like plastic finish, no text, no letters, no watermark".
- Transparent assets: ask for a flat pure magenta `#FF00FF` backdrop, one vignette or an evenly spaced grid, no ground shadow outside the figure.
- Sprite sheets: 2×2 grid, one pose per cell, same scale, same character.
- Backgrounds: 4:3 for chapters, 16:9 for the home hero, no text, leave a calm zone for UI.
- Reject generations that include text, watermarks, extra limbs or inconsistent character colors.

## 9. Motion principles

- Fast press: 120 ms down-shift of 2–3 px with the bottom lip compressing.
- Pop: 220–420 ms scale 0.92 → 1.02 → 1 for feedback and nav entry.
- Float: 3–4 s vertical ±8 px for emblem, trophy and welcome art.
- Shine: 3.6 s gentle brightness pulse on the hero primary action only.
- Progress fills ease over 420 ms; values never bounce.
- Rewards can use the existing 720 ms reveal; no extra confetti layers were added.
- `prefers-reduced-motion` and the in-app quiet/reduced setting remove all animation and transition.

## 10. Correct vs incorrect

| Correct | Incorrect |
| --- | --- |
| Orange pill "ابدأ المغامرة" with white rim and lip | Flat blue rectangle with 1 px border |
| Dark navy title inside a light panel | White title with blue shadow on a light panel |
| One bottom nav with five orb items | Home tab row + side dock + top family button competing |
| Chapter art with a calm text zone | Busy art under body copy without a shade |
| White-outlined display text on hero only | Outlined text on body paragraphs |
| Mascot in hero and welcome card | Mascot repeated on every card |
| Transparent keyed WebP on any background | Magenta fringe or visible rectangular JPEG box |
| Locked item grey-blue with a lock orb | Same saturated colors as unlocked content |
