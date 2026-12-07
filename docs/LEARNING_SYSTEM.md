# Learning system

Takka records completion and mastery separately for each child. Completion opens the next story stop. Mastery is an in-game evidence status for one lesson objective. Its default thresholds and review intervals need teacher review and observation with children before use as educational benchmarks.

## Lesson composition

| Role | Learner experience | Independent mastery evidence |
| --- | --- | --- |
| Introduce | See and hear a brief explanation of the concept. | Practice |
| Model | See a complete worked example. | Practice |
| Guided | Try an example with guidance available on screen. | Practice |
| Independent | Try a new example before seeing corrective feedback. | Eligible with a fresh, correct, unassisted answer |
| Apply | Use the concept to solve a problem in the current story. | Story application |
| Remediate | Try another example after the guide explains an error. | Practice |
| Review | Retrieve the concept in a fresh scene on a later day. | Eligible with a fresh, correct, unassisted answer |
| Transfer | Apply the concept in a different context on a later day. | Eligible as independent and transfer evidence |

The composer orders introductory, worked, and guided examples before independent assessment and story application. The author can include several examples for each role. A new lesson with an assessment must include all three teaching roles to start. Prerequisites check lesson completion. The exact number of activities comes from the lesson and the child's progress.

A missed answer reveals its explanation, followed by an unused authored practice example when one is available. The engine first looks for a practice example with the same interaction type. It allows at most two additional practice examples per session. A mistake during correction gets an explanation and the lesson advances after the child continues. A correct story application enables the authored outcome. Finishing the activities opens the next stop and gives the child a chance to revisit the lesson.

## Evidence and spacing

Each submitted answer records an activity ID, family, role, date, session, and flags for correctness, assistance, freshness, and eligibility. An activity is fresh on its first submission. Authoring checks that scenarios and answer sets genuinely differ and that transfers change context. Opening or leaving a scene preserves the current selection, hint status, and any submitted feedback. Continuing a lesson across midnight keeps its session ID and records future submissions using the current local date.

The default mastery rule requires at least three correct unassisted first attempts across at least two session IDs, two calendar days, and two example families. At least one of the attempts must be a transfer. Story replay is practice, and a submitted mistake or hint leaves the example available as practice only. Lesson completion preserves its original date during replay.

The first delayed check becomes eligible the day after completion. One unused review or transfer is selected each time. The scheduler alternates roles when both have examples. After a successful unassisted retrieval, the next delay is three days, then seven days after two or more successful retrievals. An unsuccessful or assisted retrieval returns the next eligible delay to one day. Dates use calendar days so daylight saving and resume across midnight do not turn an overnight wait into a fixed 24-hour timer.

The finite bank matters. Once every authored delayed example is submitted, the next fresh check requires more content. A missed or assisted check can exhaust the evidence needed to reach mastery in a small bank. Repeating an old example remains an option through lesson replay where that example is part of the lesson journey.

## Activities and accessibility

| Interaction | Child action and validation |
| --- | --- |
| Demonstration | Observe a static or gently highlighted sequence. Items with an audio clip can be replayed individually. |
| Visual, listening, error, observation, or story choice | Select a pictured or readable card and submit a single answer. Listening scenes use locally supplied audio and visual options. |
| Count or mark | Tap each object to count or mark it. The answer is the selected set. Counting gives a running total. |
| Build, move, or sort | Place tokens into a tray by tapping or by dragging with a supported pointer. Tap a placed item to return it. The answer is the selected set. |
| Order or construct a word | Fill slots in sequence, then submit the exact order. Letter tiles also show the assembled text. |
| Match | Pair the displayed cues in right-to-left order. The active row marks the next cue. |
| Pattern, comparison, or path | Read the pictured prefix, compare distinct groups, or choose a route with the supplied scene clues. Submit a single answer. |

Activity controls support keyboard focus and touch. Pictured controls use Arabic accessible labels. Repeated objects retain individually countable labels. The engine passes child-visible text, art, audio references, and browser choice indices to the renderer. It projects away answer IDs and checks choices separately. Hints and explanations appear at their respective teaching and feedback checkpoints. A reduced-motion preference disables example animations while preserving all objects and instructions.

## Verification

`npm --prefix game test` exercises role ordering, prerequisites, exact sequences and sets, feedback, bounded correction, saved hints and partial answers, review intervals, transfer, and replay. Restore validation checks saved attempts against the matching content version and validates the active queue and response. A pack-level test completes each authored lesson and its first review and transfer with correct answers. Learner comprehension, mastery calibration, accessibility on physical devices, and the quality of each transfer remain human review tasks.
