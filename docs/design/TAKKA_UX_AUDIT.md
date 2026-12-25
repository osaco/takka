# Takka — UX Audit (Redesign Brief)

Audience: children aged 7–10, Arabic RTL first, English LTR supported, mobile first.
Scope audited: the Vite/React client in `game/` (all routes reachable from `App.tsx`).

## Audit method

For each screen I answered seven questions: purpose, first thing a child notices, most important action, what can be removed, what can be simplified, how navigation becomes clearer, and how the same function can need less visual noise. Findings below are from code inspection of `App.tsx`, `Daily.tsx`, `StageScene.tsx`, `Atlas.tsx`, `ValleyModes.tsx`, `TakkaShop.tsx`, `RoomScreen.tsx`, `SchoolPortal.tsx`, `SplashLoader.tsx`, `ActivityView.tsx` and the legacy CSS layers, plus before/after screenshots of the built app at 390×844 and 1280×900.

## Cross-cutting findings

1. **Competing navigation.** The old home had a top family button, a four-tab row inside the home panel, a side shop dock, and separate card grids. A child had four different places to look for the next action.
2. **Legacy art mismatch.** Chapter paintings and icons were storybook watercolor while buttons and panels had several layers of green/parchment themes; the app did not look like the glossy reference universe.
3. **Tiny targets and crowded chips.** The six-grade rail, ten stage tabs, shop categories and workshop cards were dense text chips.
4. **Weak primary action on home.** "تابع الرحلة" sat inside a hero while the home panel below repeated progress, quests, chapters, daily chest and help.
5. **Long family page.** Fifty lesson `<details>` rows scrolled without a container, so settings and backup were far below.
6. **Low contrast titles after reskin risk.** Section titles inside light panels must stay dark navy; outlined white is reserved for painted art.
7. **Hidden context on mobile.** In activities, hearts, sound, prompt, hint, feedback and controls competed vertically; the primary "تحقّق" button was not visually dominant.

## Screen-by-screen audit and redesign

### 1. Splash / loader
- **Purpose:** first impression, short loading, skip.
- **Before:** storybook card with three rig characters and a small compass icon; tip text heavy.
- **Child eye:** mascot and title.
- **Redesign:** full sky scene, glossy emblem of Mowja on a cloud with stars, three key-art poses, one line tip, glossy green progress bar, single orange "ابدأ المغامرة" button.
- **Kept:** progress semantics, skip timer, reduced-motion 450 ms path.

### 2. Top bar (all screens)
- **Purpose:** identity, currencies, home.
- **Before:** brand + region + gems + gold + family button.
- **Redesign:** brand with Mowja logo + region pill, gem and gold as glossy dark-blue / gold counters. Family moved to the bottom nav (single navigation model). Gold still opens Mowja's room.
- **Removed:** `brandDivider`, `familyBtn` from the header, `SideShopDock` (hidden; the shop tab has the ready badge).

### 3. Home (journey)
- **Purpose:** continue the adventure, see progress, reach other destinations.
- **Before:** hero + dialogue + XP + four tabs + grade rail + chapter cards + daily + help.
- **After:**
  1. Hero key art with one orange CTA ("ابدأ المغامرة" / "تابع المغامرة") and a small "بيت موجة" entry.
  2. Welcome card with Mowja map illustration only before the first lesson.
  3. Two quick destinations (Games & workshops, School) as glossy cards with orb icons.
  4. Dialogue banner and XP strip.
  5. Grade rail as candy pills, chapter cards, daily mission card, help.
- **Removed:** the four-tab row; the stage/shop tutorials moved to bottom nav. One primary action, one path to every destination.
- **Child eye:** hero mascot, then orange button.

### 4. Adventure map / stage
- **Purpose:** pick the next station, see the chapter goal and seal.
- **Before:** painted banner, ten stage tabs, lanterns, passport, dialogue, review gate, thread of five stations, daily card.
- **After:** stage banner with white rim and readable white title, horizontally scrollable stage tabs (scrollable not wrapped to avoid a tall grid), passport card, dialogue, route panel with cream cards, gold "current" node, green "done" seal, blue-grey locked cards, certificate lip on the active node.
- **Simplification:** stage tabs show orb seal + short name; thread and beat labels kept because they carry progression meaning.

### 5. Story phase
- **Purpose:** introduce the station with a short comic, listen, or skip.
- **After:** white-rimmed play panel, top row with back, stage pill, hearts and sound; comic and story body on a calm blue panel; orange "انطلق" primary; green/blue secondary "اسمع الحكاية"; "تخطّ الحكاية" as a quiet text button.
- **Fixed:** chord of white section title on light panel removed; body stays dark navy.

### 6. Learning activity
- **Purpose:** answer one clear task with one primary action.
- **Before:** mixed light surfaces, small tokens, flat green check button.
- **After:** teacher card with rig character and title, prompt bubble, ice-blue tray, toy tokens (white, pressed = gold), yellow hint card, blue "teach" / green "good" feedback banners with white text, centered full-width orange/green primary on mobile, "تحقّق" disabled state grey-blue, "ساعدني" green secondary.
- **Kept:** hearts/shield, progress bar, story sparks, streak.

### 7. Games & workshops hub
- **Purpose:** choose one of seven play modes.
- **Before:** horizontal strip of cards cut off at the screen edge.
- **After:** wrap grid (2 columns mobile, auto-fill desktop), active card warm gold, active panel with white rim, mini-game hub cards in glossy cream, level buttons and shell bar restyled.
- **Empty/locked:** locked stickers keep the grey-blue lock treatment.

### 8. Mini-games (10 games: shells, level select, completion)
- **Shell/level select:** dark-blue title bar, white-rimmed board, glossy level buttons, gold reward pill.
- **Completion:** glossy blue panel, gold stars, orange primary, green replay, blue back.
- **Not changed:** all game logic, levels, scoring and progression keys.

### 9. Shop, quests, achievements (modal + inline)
- **Purpose:** spend gems/gold, claim quests, inspect achievements.
- **Before:** green striped header with dark title, long category row, many pale cards.
- **After:** glossy blue header with white title, cream counters, wrapped category pills, active green pill, quest cards with green "ready" state, orange claim/buy buttons, grey-blue owned/disabled, reward cards gold, chest modal glossy blue with trophy illustration at full reveal.
- **Kept:** all tabs, quest logic, weekly chest, item effects.

### 10. Mowja's room
- **Purpose:** care loop, quick activities, decoration.
- **Before:** warm peach room with its own styling layer.
- **After:** white-rimmed room frame, glossy top bar, pill room tabs, green active room/tab, cream cards for items and quick cards, bottom nav retained for escape. Room scene art stays as authored (identity preserved).
- **Not changed:** care meters, food unlock rules, furniture economy.

### 11. School portal & school desk
- **Purpose:** explain the curriculum track and future plans; `grades` build uses the real desk.
- **After:** blue header card with white text and gold lock badge, grade pills (active green), cream subject list, plan cards with gold "قريبًا" badges, disabled buttons grey-blue.
- **Not changed:** lock state, copy, data ownership.

### 12. Family & settings
- **Purpose:** profiles, progress records, audio, backup.
- **Before:** 50 long `<details>` rows pushed audio and backup far down; title rendered white on a light panel.
- **After:** dark navy title, stacked labeled fields, green "إضافة طفل" button, records inside a bounded scroll box (max 62 vh) with pill status tags, sliders and checkboxes enlarged, backup and family CTA restyled in the same system.
- **Not changed:** local-only save, import/export rules, privacy copy.

### 13. Dialogs, notices, empty and locked states
- **Dialogs/overlays:** dark blue scrim with blur, glossy blue sheet, white rim, pink close orb.
- **Notices/alerts:** yellow toy card with white rim.
- **Empty state:** new welcome illustration with Mowja and map on home when no lesson is completed.
- **Locked:** blue-grey card + lock orb; never the same saturation as playable content.
- **Error:** red orb/pink accent for close and error iconography, red heart row.

## Issues intentionally left

- Rig characters remain watercolor SVG rigs (14 poses × 4 heroes); they were not regenerated to protect pose/skin/pet logic and identity.
- Room scene backdrop and story comic panes keep their authored illustrated style.
- The `homeTab='shop'` inline panel remains in code for compatibility even though the shop is now a modal from bottom nav.
- Accessibility was spot-checked via semantic roles and focus rings, not a full axe run in this pass (the existing `test:e2e` journey still owns that check).
