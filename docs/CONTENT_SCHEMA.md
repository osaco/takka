# Takka content authoring

Takka’s first region uses one lesson per skill. The runtime contract lives in [game/src/schema.ts](../game/src/schema.ts). The skill map, provenance and review queue travel with the [authoring exchange](../content/authoring/README.md). Built-in text and examples are original, Arabic-first and organised by chapter in [game/src/content](../game/src/content).

## Lesson and skill

| Field | Contract |
| --- | --- |
| `id` | Stable lowercase, hyphenated skill slug used by persistence. |
| `title`, `objective` | Short Arabic title and observable learning objective. |
| `domain` | `ar`, `math`, `en`, `science` or `islam`. |
| `chapter` | `1` for جسر البلّور, `2` for مكتبة الفوانيس, `3` for بستان السحاب. |
| `hero`, `story`, `consequence` | `mowja`, `nuqta` or `addoud` with short Arabic entrance and outcome dialogue. |
| `prerequisite` | Earlier skill IDs that are required for the skill or to reach its scene. Acyclic order follows pack order and can reference the installed bank on import. |
| `source` | Semicolon-delimited source IDs in [sources.json](../content/authoring/sources.json) or the packet source list. |
| `activities` | Variable-length authored list with teaching, practice, evidence and delayed variants. |

The machine-readable skill map in the audit projects `id`, `title`, `objective`, `domain`, `chapter`, `prerequisite` and an array of `sources` from these fields. Keep IDs stable across typo or audio fixes. New tasks that differ materially receive new activity IDs and families because progress references them.

## Activities

| Field | Contract |
| --- | --- |
| `id`, `family` | Activity ID is `<lesson.id>.<family>`. Family identifies the underlying example and must be unique within the skill. Use a new situation, representation or operation for a fresh family. |
| `role` | `INTRODUCE`, `MODEL`, `GUIDED`, `INDEPENDENT`, `APPLY`, `REMEDIATE`, `REVIEW` or `TRANSFER`. |
| `kind` | Renderer contract in the table below. |
| `prompt`, `hint`, `explanation` | Arabic instruction, optional help to the learner, and feedback giving the reason. Demonstrations use empty hint and feedback strings. |
| `items`, `display` | Choices or demonstration cards in `items`. Optional `display` holds static cues in presentation order, starting on the right. A token has `id` of `p1` etc. in items or `v1` etc. in display, plus at least one of `text`, `art` or `count`. With art, count repeats one clear icon that many times. `voice` may add audio replay to an authored static display cue. |
| `answer` | Valid token IDs. The engine passes only scene fields to rendering. Answer IDs, family labels and unpublished editorial metadata stay out of the child-facing display. |
| `audio` | ID in local pronunciation manifest. English classroom instructions remain Arabic. Starter English lessons currently register six English IDs. |
| `target` | Optional explicit slots for ordering, pairing, and word pieces. Use with set activities when the prompt explicitly calls for an exact size. Never use a displayed target to disclose a quantity the learner is being asked to infer. |

| Kind | Visible evidence and response |
| --- | --- |
| `show` | Intro or fully worked model with objects or words and narration. Empty answer. Reading order follows Arabic. |
| `choose`, `listen` | Select one tile. A listening task includes a local clip with image-only choices. |
| `count`, `mark` | Tap each requested object once or mark every qualifying item. Order is immaterial. |
| `build`, `move`, `sort` | Build one group or place selected objects into a shared destination. Tap or drag. Order is immaterial. |
| `match` | Pair each visible cue with a response in cue order. The answer includes one distinct token per cue. |
| `order`, `word` | Put tokens into slots from the right, with exact order. Word tiles contain ordinary Arabic letters and composable diacritics. |
| `pattern` | Complete an imaged or narrated pattern with one choice. |
| `error`, `compare` | Select one discrepancy or compare visible groups. Use quantity on rendered artwork where needed. |
| `path`, `story`, `observe` | Make a reasoned choice in a story or scientific situation. Prompts establish enough context to select one supported response. |

All initial lessons introduce, model and guide before independent practice and story application. Each skill has fresh remediation and at least two retrieval and two transfer activities. The latter give the engine several different delayed opportunities. The number of interactions reflects the skill and lesson progression. For example, the English plant vocabulary lesson explicitly introduces three words and checks each.

## Editorial checks

Avoid changing a distinctive option style, length or position to signal correctness. Keep visually identical tokens equivalent. Add a short rationale that names the concept and explains the choice. For a near review, change meaningful item values or arrangement. For transfer, use the skill in a different setting, representation or application.

Distinguish written letter identity from speech and preserve the relevant marks. Count audibly and visibly without pre-printing the answer. Teach the English word with an image, Arabic explanation and local pronunciation before independent listening. Distinguish a science observation from its inference and spell out relevant controls. Keep Islamic instruction separate from magical events, use a source for the actual teaching, and record qualified review as pending until it has occurred.

See the [starter curriculum audit and review queue](../content/authoring/EDUCATIONAL_AUDIT.md).
