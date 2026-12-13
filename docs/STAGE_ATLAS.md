# Five-level atlas

Each of the ten destinations contains five playable levels. The first five destinations form a continuous starter path. Grades 2–6 can each start directly from the home page. Finishing a destination earns its illustrated seal. Evidence of mastery is tracked separately from completion.

## Grade entry points

The subject references guide selection of prerequisite skills. Stories, numbers, worked examples and reasoning tasks were written for this game. A teacher still needs to check scope, language and difficulty with children.

| Grade and story | Reading and reasoning | Number work | Curriculum reference |
|---|---|---|---|
| 1 · Valley | Letters, labels, instructions and patterns | Counting, composition, place value and sharing | [Grade 1](https://moe.edu.ps/uploads/new_pal_books/math_1_both.pdf) |
| 2 · Olive harvest | Order events and extend a pattern | Tens, addition and subtraction | [Grade 2](https://moe.edu.ps/uploads/new_pal_books/math2.pdf) |
| 3 · Orange orchard | Cause, effect and number patterns | Products, missing factors and sharing | [Grade 3](https://moe.edu.ps/uploads/new_pal_books/math_3.pdf) |
| 4 · Market | Support an inference with clues | Division, remainder and perimeter | [Grade 4](https://moe.edu.ps/uploads/new_pal_books/math_4.pdf) |
| 5 · Spring | Main idea, details and route constraints | Common multiples and fractions of quantities | [Grade 5](https://elearn.edu.ps/c5/) |
| 6 · Lighthouse | Distinguish observations and opinions, check evidence | Unit rates, proportions and percentages | [Grade 6](https://elearn.edu.ps/c6/) and [ratios](https://ibnsina.ps/ar/learn/1964) |

## Daily practice

Three submitted attempts and one correct response earn one star when the child opens the chest. A hint counts toward participation. Streaks use the local calendar day of each attempted activity. Yesterday’s streak continues until the end of today. Opening a chest records a day on the current profile, included in backup and restore.

## Instructional decisions

* The child watches a worked example, practises with support, then tries independently and applies the skill to a story problem. The [IES practice guide on instruction and study](https://ies.ed.gov/ncee/wwc/PracticeGuide/1) supports alternating examples with problems and spacing practice over time.
* Objects, pictures and numbers appear together in counting and quantity tasks. The [IES early mathematics guide](https://ies.ed.gov/ncee/wwc/PracticeGuide/18) recommends teaching number and operations in a developmental progression. The [EEF early mathematics guidance](https://educationendowmentfoundation.org.uk/education-evidence/guidance-reports/early-maths) also describes using stories and representations in meaningful contexts.
* After a level, recall becomes available on a later local calendar day. Independent success spaces out the next opportunity to three and then seven days. After an error or hint the child can return the next day. New prompts and transfer tasks take priority. After those run out, the oldest variant returns for maintenance and earns no fresh assessment credit.
* The five-level grouping and the particular intervals are product decisions. They have not been tested as optimal for the children using this app. The visual sequences can be viewed with motion disabled. Arabic narration remains deferred.

## Browser evidence

The Windows production preview was tested in headless Chromium with a simulated Hebron calendar. The full offline run finished 50 levels and 10 stamps, then exercised four delayed tasks per level and returned for a maintenance review. It exercised 17 interaction kinds and nine automated axe checks. It also checked a saved correction, chest persistence, English clip decoding, separate profiles and backup restoration. See [the map](evidence/02-path-mobile.png), [story](evidence/03-story-mobile.png), [stamp](evidence/11-stage-stamp-mobile.png) and [chest](evidence/15-open-chest.png).

The full browser run used the build before two tied ranking examples were corrected. The corrected build passed 29 unit and regression checks and structural validation of 510 activities. Its separate /takka/ subdirectory run exercised a delayed bundle, [walking loader](evidence/12-loading.png), all six grade choices, scene skip, replay and continue, and the [grade-six checkpoint](evidence/14-grade-six.png) after an offline reload. The screenshots use simulated mobile viewports. [Field review](BLOCKERS.md) remains pending.

Reproduce inside game with npm run check, npm run build, npm run test:e2e -- --screenshots, and npm run test:site. Both browser scripts accept TAKKA_CHROMIUM for an installed Chromium executable.
