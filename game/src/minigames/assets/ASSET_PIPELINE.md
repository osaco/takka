# Takka Mini Adventures — Asset Production Pipeline

## Status
- **Shared 2.5D PNG Icon Library**: 99 PNG assets (`game/public/icons/`, `game/public/icons/stages/`, `game/public/icons/ui/`, `game/public/chests/`) are generated, cropped, defringed, and active in the production bundle.
- **Interactive SVG Scenes & Geometry Sprites**: Used for dynamic, interactive, and coordinate-exact mini-games:
  - `little-detective`: Layered 2.5D-styled SVG scenes (Kitchen, Garden, Library, Classroom, Coastal Market) where every target object's `<g>` coordinates and clickable hit-area match 1:1.
  - `fraction-restaurant`: Dynamic SVG pizza/pie/cake sector slicing with crisp 2.5D outlines and toppings.
  - `pattern-train`: Animated SVG locomotive, tracks, and 2.5D carriages.
  - `word-factory`: Animated SVG conveyor belt, gears, and letter tiles.
  - `vocabulary-doors`: Ornate 2.5D-styled SVG magical doors and animated keys.
  - `treasure-balance`: Physics-driven SVG balance beam + `chests/chest-closed.png` / `chests/chest-open.png`.
  - `shadow-laboratory`: Real-time geometric raycast shadow projection in SVG.
- **Image Generation Fallback**: During this session, `generate_image` hit `HTTP 429 RESOURCE_EXHAUSTED` for additional scene sheets. Per Section 7 guidelines, original layered 2.5D-styled SVG scenes and existing 2.5D PNG sprites are used so every asset exists, loads offline, and renders crisply.
