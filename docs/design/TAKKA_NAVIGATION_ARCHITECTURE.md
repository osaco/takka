# Takka — Navigation Architecture

## Principles

- One persistent primary navigation for everything outside a lesson.
- Five destinations, each with a large glossy orb icon and one Arabic label.
- A child can always reach home, continue the adventure, open games, open the shop, or reach the family area in one tap.
- Lessons hide the bottom navigation so the answer and the primary check button own the screen.
- Back actions are explicit within a context (stage → map, play → map, sub-tab → adventure).

## Primary navigation: `.worldNav`

Fixed bottom pill, 5 equal items, visible on every screen except `play` and `schoolPlay`.

| Order (RTL: right → left) | Label | Icon | Target | Active when |
| --- | --- | --- | --- | --- |
| 1 | الرئيسية | `home` blue orb | `nav('home')`, `homeTab='journey'` | `screen==='home'` and not workshops |
| 2 | المغامرة | `map` green orb | `map()` (opens current/next stage) | `screen==='map'` |
| 3 | الألعاب | `games` purple orb | `nav('home')`, `homeTab='workshops'` | `screen==='home' && homeTab==='workshops'` |
| 4 | المتجر | `shop` orange orb | opens shop modal | `shopOpen === true`; red badge shows claimable rewards |
| 5 | للأسرة | `family` pink orb | `nav('family')` | `screen==='family'` |

Active item: raised ice pill, inner white ring, enlarged icon tilted −4°, `aria-current="page"`.

## Screen map

```
Bottom nav
├── الرئيسية (home / journey)
│   ├── hero CTA → play current station  |  map when nothing active
│   ├── quick: Games & workshops → home / workshops
│   ├── quick: School → home / schoolPortal (explains curriculum; locked plans)
│   ├── grade rail → filters chapter cards
│   └── chapter card → map (selected stage)
│   └── "بيت موجة" → room
├── المغامرة (map)
│   ├── stage tabs → switch stage
│   ├── station node → play lesson (or replay)
│   ├── review card / review gate → review session or stage review modal
│   └── back in play → map
├── الألعاب (home / workshops)
│   ├── arena cards → mini-games, olive/fraction lab, rhythm, riddle, sprint, stickers, drawing
│   └── "رجوع للمغامرة" → home / journey
├── المتجر (modal, any screen)
│   ├── tabs: golden shop / quests / achievements
│   └── close → previous screen
└── للأسرة (family)
    ├── profiles, records, audio, backup
    └── "إلى الرحلة" → map
```

`room` (Mowja's house) is reached from the hero button and from the gold counter; bottom nav remains available to leave.
`school` / `schoolPlay` exist for the `grades` build and the school entry; bottom nav is visible on `school` and hidden during `schoolPlay`.

## What was removed or merged

| Old element | Disposition |
| --- | --- |
| Top `.familyBtn` | Merged into bottom nav item "للأسرة" |
| Home `.homeNavTabs` (4 tabs) | Removed; destinations moved to bottom nav, school kept as a quick card |
| `.SideShopDock` | Hidden; shop is a bottom-nav destination with a ready badge |
| Top region label "وادي الفوانيس" | Shortened to "عالم تِكّة" and hidden on mobile |
| Hero audio pills (theme song + welcome) | Removed from hero to keep one primary action; theme song remains in family settings |

All features remain reachable: theme song and welcome voice are in family/settings and the coach buttons; school portal is a quick card; shop opens from top counters and bottom nav; room opens from hero and gold counter.

## Sub-tab navigation

Non-journey home tabs (workshops, schoolPortal, inline shop) show a green "رجوع للمغامرة" button at the top. The home nav item stays active for school/inline shop because they are pages inside the home adventure context.

## RTL / LTR behavior

- Navigation layout is a CSS grid; DOM order is home → map → games → shop → family. In RTL the first item sits on the right, matching Arabic reading direction.
- Icons are symmetric or authored for the inline-start side; back arrow points toward inline start (right in RTL).
- Nav badge uses `inset-inline-end`.
- No `direction` overrides on the nav, so LTR (`lang="en" dir="ltr"`) simply mirrors the grid.
- Stage tabs scroll horizontally inside their pill; active tab is scrolled into view by the browser when focused.

## Accessibility contract

- `nav aria-label="التنقل الرئيسي"`, each item is a real `<button>` with text label plus `aria-current`.
- Shop ready badge is visual; the button's accessible name is "المتجر" plus count if read (badge is not the only signal for claimable rewards because the shop header and quests are labelled).
- Minimum touch height 48–56 px; focus ring uses the global cream/blue double ring.
- Bottom nav does not hide focus; page padding-bottom equals nav height + 34–48 px so content is never permanently covered.
- Motion is disabled in reduced/quiet modes.
