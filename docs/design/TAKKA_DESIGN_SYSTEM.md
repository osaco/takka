# Takka — Design System

Source files:

| File | Role |
| --- | --- |
| `game/src/design/tokens.css` | Tokens, legacy `--pa-*` bridge, focus ring, motion values |
| `game/src/design/takka-world.css` | World theme: canvas, components, all screen skins, motion, responsive |
| `game/src/design/WorldIcon.tsx` | Original glossy circular SVG icon family |
| `game/src/design/../fonts/baloo-*.woff2` | Local Arabic + Latin display font |

`App.tsx` imports `tokens.css` then `takka-world.css` after every legacy stylesheet. Rules are scoped with `#root .app[data-theme]` so they also win against lazily injected screen CSS (room, school, shop, mini-games).

## Tokens

### Color
All tokens are listed in `TAKKA_ART_DIRECTION.md` section 2 and defined at `:root` in `tokens.css`:
sky (`--tk-sky-*`), navy text (`--tk-navy*`), panel gradient stops, five action ramps (`--tk-green-*`, `--tk-orange-*`, `--tk-blue-*`, `--tk-pink-*`, `--tk-purple-*`), reward and semantic tokens, cream tokens, and the `--pa-*` legacy bridge.

### Typography
- `--tk-font: 'Takka Baloo', Tahoma, 'Segoe UI', sans-serif`
- Sizes: `--tk-size-xs` 0.78rem → `--tk-size-2xl` clamp(2–3.1rem)
- `--tk-weight-bold: 800`
- Display shadow recipe is applied only to `.hero h1`, `.stageScene h1`, `.takkaSplash__emblem h1` and `.brand b`.

### Spacing
`--tk-space-1..7`: 4, 8, 12, 16, 22, 30, 44 px.

### Radii
`--tk-radius-sm` 14, `md` 22, `lg` 32, `xl` 42, `pill` 999.

### Elevation
- `--tk-shadow-chip`: stacked HUD counter
- `--tk-shadow-panel`: page panel
- `--tk-shadow-toy`: action button with bottom lip
- `--tk-shadow-toy` consumers set `--tk-lip` per color

### Icons
`--tk-icon-sm` 22, `md` 30, `lg` 44. Touch minimum `--tk-touch-min: 48px`.

### Motion
`--tk-motion-fast` 120ms, `base` 220ms, `slow` 420ms, `reward` 720ms; easings `--tk-ease-pop` (overshoot) and `--tk-ease-out`. Keyframes: `tk-pop`, `tk-float`, `tk-shine`, `tk-nav-in`. All disabled under `prefers-reduced-motion`, `[data-motion="reduced"]` and `.quiet`.

### Breakpoints
Mobile ≤ 680 px, small mobile ≤ 380 px, tablet ≤ 1024 px, desktop > 1024 px.

## Components

### Navigation
| Component | Class | Notes |
| --- | --- | --- |
| Primary bottom nav | `.worldNav` | Fixed pill, 5 items, max 600 px, safe-area aware |
| Nav item | `.worldNav__item` | Orb icon + 0.76rem label; active raises icon and adds inner white ring |
| Nav badge | `.worldNav__badge` | Red count bubble for claimable rewards |
| Back / secondary | `.backBtn`, `.lightBtn` | Blue or green pill with 4–5 px lip |
| Stage tabs | `.atlasTabs` | Scrollable orb tabs; `aria-current` = raised ice pill |
| Room / shop / mode tabs | `.houseRoomTab`, `.shopTabs`, `.shopCats`, `.modeTabs` | White pills; active = green |
| Section header | `.sectionTitle` | Dark navy heading + ice badge |

### Interactive
| Component | Class | States |
| --- | --- | --- |
| Primary button | `.primary` | Orange gloss, hover lift, active 3 px push, disabled grey-blue |
| Secondary button | `.lightBtn`, `.sceneGo`, `.coachBtn` | Green gloss |
| Calm button | `.backBtn`, `.listen`, `.audioPill` | Sky-blue gloss |
| Icon orb | `WorldIcon` | 7 tones, 12 glyphs |
| Token / choice | `.activity-token` | White → gold when selected/placed; disabled no lift |
| Grade pills | `.gradeRail button` | `aria-pressed` green |
| Progress | `.progress`, `.questBar` | Navy track + glossy green fill |
| Badge | `.badge` | Ice pill |
| XP strip | `.xpStrip` | Dark-blue HUD pill |
| Focus | global | Cream + blue double ring |

### Content
| Component | Class | Result |
| --- | --- | --- |
| Chapter / activity card | `.chapterCard`, `.arenaCard`, `.mg-card` | Cream/ice card, 3 px white rim, 5 px lip, lift on hover |
| Lesson node | `.node`, `.current`, `.done`, `.locked` | Cream current gold, done green orb, locked blue-grey |
| Passport / stamp | `.passport`, `.passport.stageStamp` | Ice card; sealed = gold card |
| Daily chest card | `.daily` | Cream card with orange open button |
| Quest / achievement | `.questCard`, `.ready`, `.done` | Ready green, done dim |
| Shop product | `.shopItem`, `.rarityTag`, `.shopBuyBtn` | Orange buy, grey-blue owned |
| Dialogue banner | `.dialogueBanner` | Cream card, blue choice pills |
| Prompt / hint / feedback | `.prompt`, `.hint`, `.feedback.good/.teach` | White-rimmed bubbles; blue teach, green good; white text on banners |
| Welcome / empty | `.worldWelcome` | Mowja map illustration + CTA |
| Reward | `.chestRewardCard`, `.chestTrophyArt` | Gold cards + trophy art at full reveal |
| Family record | `.records details` | Bounded scroll area of cream rows |

### Feedback states
- **Success:** green banner (`feedback.good`), green orb seals, `tk-pop`.
- **Error / try again:** blue teach banner, pink/red close orb, red heart row; no punishment copy changed.
- **Loading:** splash uses glossy sky card + green progress; suspense fallbacks stay text-only.
- **Empty:** home welcome card with illustration.
- **Locked:** blue-grey surface + lock orb (`--tk-lock-*`).
- **Completion:** gold passport card, stage cutscene, trophy illustration in chest modal.

## Responsive rules

- Mobile ≤ 680: hero becomes a bottom-anchored 430 px card, hero text sits in a deep blue shade; panels 26 px radius; quick cards single column; grade pills 3-up (wrap); route nodes full width; arena grid 2 columns; nav is 28 px radius, 56 px items; controls stack full-width.
- ≤ 380: smaller brand and counters, 0.64rem nav labels.
- Tablet 681–1024: hero text max 60%.
- Desktop: max content 1120 px; hero text up to 56% / 560 px; route nodes max 470 px; nav floats at bottom center.
- RTL is native (`dir="rtl"` on `<html>`): logical properties (`inset-inline-*`, `margin-inline-*`) are used for pills, tags, nav badges and hero friendship button. No mechanical mirroring.

## Legacy bridge

Old components still reference `--pa-*`. `tokens.css` maps them onto the new palette. Old selectors such as `.app[data-theme] .hero` remain but are overridden by the new world stylesheet; date- and theme-based backgrounds are kept only where they do not reduce contrast.

## Rules for new components

1. Use tokens; do not add raw hex values in component CSS.
2. New card = 20 px radius, 3 px white rim, cream/ice fill, 5 px lip.
3. New action = pill, cream rim, gradient ramp, colored lip.
4. New icon = `WorldIcon` with a named tone or an existing `Icon` PNG; never mix emoji.
5. New screen = one `.primary` action, dark navy headings in `.panel`, one `.worldNav` context.
6. New illustration = transparent WebP in `public/world/`, registered in `public/world/manifest.json`.
