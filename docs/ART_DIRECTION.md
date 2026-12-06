# Art direction

The Valley of Lanterns is a storybook outdoors at blue hour. Stony indigo paths, amber lamps and sea-glass greens give the valley a consistent identity. Crystal Bridge accents that palette with quartz pink. Lantern Library uses plum shadows and honey windows. Sky Garden lifts the palette toward mint and peach dawn.

## Screen composition

The opening frames the child as Mowja’s travel companion. The first view establishes the bridge with one background painting, one guide, an Arabic title and a primary action. A chapter index supports finding a location again. The active path uses repeated stepping points connected by a rail. In activities, quiet backdrops and solid object silhouettes keep the teaching examples legible. Illustrated story scenes return at the opening and consequence of a station.

| Material | Color | Use |
| --- | --- | --- |
| Twilight ink | `#192843` | Dark trail outline and visual grounding |
| Lantern paper | `#fff5db` | Story light and pale details |
| Lantern glow | `#ffc863` | Trail markers and warm attention accents |
| Sea glass | `#89e4bc` | Luminous green and related character hues |
| Quartz rose | `#ef8d9b` | Crystal Bridge accents |

The landscape palette comes from the same materials depicted on the trail. Ink is the darkest blue spruce. Amber comes from the lantern glass, and the character colors are mixed to stay visible against the three chapter paintings.

## Character library

All poses share each character’s 136 × 120 rig. Pose changes rotate the gesture and head groups and switch eye and mouth geometry. The model sheets export those same live rigs.

| Character | Silhouette and identity | Model sheet |
| --- | --- | --- |
| Mowja | Low turtle shape, sea-glass face, coral shell with a wave spiral, and plum satchel | [Mowja](art/mowja.svg) |
| Nuqta | Hovering purple ink drop with a single gold mark and small outstretched hands | [Nuqta](art/nuqta.svg) |
| Addoud | Rounded brass body with a winding key, stout feet and a glazed face | [Addoud](art/addoud.svg) |

Each sheet contains idle, walk or hover, thinking, explaining, pointing, celebrating, encouraging, listening, surprised and dialogue. Use encouraging after difficulty and reserve celebratory poses for helpful progress. The guide remains readable when motion is reduced.

## Teaching objects

Learning art is live SVG. Each object sits on a consistent 96 × 96 canvas and has an Arabic label for the outer control. Use standalone items for quantities. Chapter scenery contains contextual decoration and is marked decorative for assistive technology. Never ask the learner to count objects in a chapter backdrop.

Equivalent pictures of homes, doors, windows, leaves, flowers and trees vary by silhouette or internal geometry. Wet paper has a rippled outline and visible droplets. Wet soil shows a droplet and continuous highlights. Dry soil uses cracks. The light diagrams use a solid card and distinct beam geometry. Upright and drooped seedlings have different stems and leaf angles.

- [Runtime art manifest](../game/public/art/manifest.json)
- [Chapter image generation prompts](art/IMAGE_PROMPTS.md)
- [Character rig source](../game/src/Character.tsx)
- [Teaching object source](../game/src/ObjectArt.tsx)

Run `npx tsx --tsconfig tsconfig.json tools/export-art.tsx` from `game/` to rebuild the model sheets and manifest. The three runtime paintings use 1440 × 960 local WebP with a combined encoded size of 557,366 bytes.

## Motion

Idle uses a gentle breath or hover. Mowja’s walk is a 660 ms step cycle. Character outcomes use a 540 ms nod or cheer. The completion light settles within 780 ms and leaves a visible glow. Learning items retain their selected state after manipulation. System reduced motion and the game’s quiet state should leave stable, readable end frames.

The visual direction exercise used seven settings: lantern field guide, woven trail map, pocket specimen book, tile path, paper theater, rooftop observatory and shadow puppet stage. The first concept was selected by direction roll `022c0ca3`. Its route and material contrasts support locating a station and using the learning surface in the same chapter.
