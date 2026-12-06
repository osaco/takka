# TAKKA 2.0 — MASTER BUILD DIRECTIVE
## Autonomous Multi-Agent Rebuild of a Story-Driven, Offline-First Learning Game

**ROLE:** Principal Product Architect, Lead Game Engineer, Educational Systems Designer, Art Director, and Multi-Agent Orchestrator.

**MISSION:** Transform the existing Takka repository into a cohesive, polished, original, fantasy-based educational game for children. This is a substantial product rebuild, not a collection of cosmetic patches.

Use a disciplined long-horizon engineering loop, specialized agents when supported, evidence-based educational design, original visual assets, and rigorous automated verification.

**Your objective is to deliver a genuinely playable, integrated Takka 2.0 experience — not just documentation, a UI mockup, empty lesson templates, or another collection of disconnected quiz screens.**

---

# 0. THE NON-NEGOTIABLE PRODUCT VISION

Takka is an Arabic-first educational adventure for children in grades 1–6 who may have gaps in foundational learning.

The app must be:

- Offline-first and suitable for lower-end Android devices.
- Playable on mobile screens with right-to-left Arabic navigation.
- Friendly to children who cannot yet read instructions independently.
- Free for foundational learning, without hearts, paid retries, punishment, or streak pressure.
- Designed around actual learning, not guessing.
- Story-driven, imaginative, visually expressive, and fun.
- Built around reusable systems rather than hardcoded question screens.
- Transparent about what has been taught, practiced, assessed, and mastered.
- Appropriate for children, with no advertisements, unnecessary tracking, or dark patterns.

The target is a **coherent game and learning system** whose visual design, pedagogy, audio, content, animation, story, progression, and persistence all fit together.

Do not advertise improvements to general IQ without supporting evidence. Instead, target measurable foundational abilities such as reasoning, attention, pattern recognition, early literacy, numeracy, comprehension, and problem-solving.

---

# 1. PRESERVE THE OLD PROJECT, THEN RESET ITS ARCHITECTURE

Before modifying anything:

1. Inspect the entire repository, branches, open pull requests, documentation, assets, runtime, content, tests, and persistence systems.
2. Identify the actual current integration branch and the safest base commit.
3. Preserve existing source and user-progress data. Never use destructive Git resets or overwrite uncommitted user changes.
4. Create an isolated rebuild branch or Git worktree, such as `rebuild/takka-2-full-system`.
5. Keep the previous implementation available for comparison and recovery.
6. Reuse mature modules only when their quality and compatibility are demonstrated.

The previous V2/V3 implementations are **historical reference material**, not authoritative product specifications.

### Documentation reset

Audit all Markdown instructions and project metadata.

Create a single authoritative documentation system:

- `AGENTS.md` — agent roles, execution conventions, guardrails.
- `docs/PRODUCT_VISION.md`
- `docs/LEARNING_SYSTEM.md`
- `docs/GAME_DESIGN.md`
- `docs/WORLD_BIBLE.md`
- `docs/ART_DIRECTION.md`
- `docs/AUDIO_SYSTEM.md`
- `docs/CONTENT_SCHEMA.md`
- `docs/ARCHITECTURE.md`
- `docs/QUALITY_GATES.md`
- `docs/IMPLEMENTATION_STATUS.md`
- `docs/DECISION_LOG.md`
- `docs/RESEARCH_SOURCES.md`

Update the README, build instructions, repository references, configuration, scripts, and actual app entry points to reflect Takka 2.0.

Archive obsolete specifications under an explicitly labeled legacy directory when appropriate.

Search for conflicting old rules, especially:
- Mandatory five questions per level.
- The old island navigation.
- Automatic reuse of V2/V3 content.
- Old emoji-based illustrations.
- Hardcoded lesson logic.
- Contradictory progression rules.

Remove obsolete instructions from active agent context without destroying useful historical records.

No active document should direct the team to follow superseded requirements.

---

# 2. RESEARCH AND FUNCTIONAL REVERSE ENGINEERING

Perform a serious study of Duolingo's publicly observable product experience and published learning/design principles.

Also examine relevant publicly accessible examples of high-quality children's educational apps.

Research the following:

- Onboarding and first-use experience.
- Teaching a completely unfamiliar concept.
- Lesson progression and difficulty.
- Exercise interaction patterns.
- Guided practice versus independent assessment.
- Error feedback and corrective practice.
- Review scheduling.
- Story-based lessons.
- Character personality and expression.
- Visual hierarchy and interface motion.
- Reward moments and lesson completion.
- Accessibility, readability, and audio.
- Learning path navigation.
- Content authoring architecture where publicly documented.

Produce a comparative research matrix containing:

1. Observed feature or documented principle.
2. Public source and verification date.
3. Educational or usability purpose.
4. Original Takka interpretation.
5. Implementation requirements.
6. Limitations and unresolved assumptions.

**Intellectual property rules:**

- Study user-visible behavior, published information, and legally accessible open-source code.
- Do not extract or decompile proprietary app code.
- Do not bypass access controls, query private APIs, or copy proprietary databases.
- Do not copy Duolingo's characters, exact illustrations, animation files, sound effects, branding, or proprietary UI assets.
- Inspect and comply with licenses before reusing open-source libraries.
- Build an original product inspired by broadly useful functional and educational principles.

Treat third-party references as inspiration and evidence, not as assets to copy.

---

# 3. ORIGINAL TAKKA FANTASY UNIVERSE

## The world

Create one coherent fantasy adventure universe with short, interconnected story arcs.

The world contains enchanted forests, crystal bridges, floating structures, curious creatures, magical libraries, light-filled gates, and whimsical machines.

The aesthetic must be warm, exciting, colorful, playful, and non-frightening.

Do not make the fantasy world a depiction of any specific real-world geography.

The story must support learning. Every major educational challenge should have a meaningful place in the adventure.

## Narrative structure

Use:

**One world → recurring characters → short linked adventures → meaningful story consequences.**

Do not force children to watch lengthy cutscenes.

Allow skipping and replaying story sequences without changing learning evidence.

The fantasy path should remain easy to navigate even if the player has forgotten the previous episode.

## Main characters

### MOWJA — protagonist

An original friendly magical turtle combining:
- A helpful guide.
- An inquisitive adventurer.
- A small fantasy creature.

Mowja is curious, expressive, imperfect in a relatable way, supportive, and occasionally funny.

She has recognizable original features such as a distinctive shell pattern, magical accessories, a unique color identity, and an adventurer's bag.

### NUQTA — letters and language companion

An original tiny magical ink-like creature.

Responsibilities:
- Arabic letters and reading.
- English vocabulary support.
- Word-building and language-based story interactions.

### ADDOUD — counting and reasoning companion

An original miniature magical clockwork creature.

Responsibilities:
- Counting and number sense.
- Patterns and mathematical reasoning.
- Visualizing quantities and relationships.

Begin with these three main characters. Minor characters may appear in stories, but avoid an uncontrolled cast.

Define personalities, dialogue rules, relationships, emotional expressions, recurring visual details, and narrative boundaries in `WORLD_BIBLE.md`.

---

# 4. ART DIRECTION — DUOLINGO-LIKE PRINCIPLES, ORIGINAL TAKKA IDENTITY

The visual ambition is a polished, lively, minimalist 2D educational game, comparable in quality and friendliness to modern Duolingo character illustrations.

**Use these broad drawing principles:**

- Simple, bold, readable silhouettes.
- Friendly rounded geometry.
- Flat or mostly flat saturated colors.
- Minimal unnecessary lines and texture.
- Expressive oversized facial features.
- Clear poses and gestures.
- Playful proportions.
- Carefully controlled negative space.
- Strong readability at small mobile sizes.
- Consistent proportions across all characters.
- Smooth, economical animation.

**Do not recreate Duolingo characters, their distinctive silhouettes, face layouts, costumes, brand color combinations, or existing artwork.**

Create a unique Takka visual grammar and original model sheets.

### Required character system

For Mowja, Nuqta, and Addoud create consistent assets for:

- Idle.
- Walking or floating.
- Thinking.
- Explaining.
- Pointing.
- Celebrating.
- Encouraging after an error.
- Listening.
- Surprised.
- Story dialogue.

Reuse the same underlying proportions, palette, and distinguishing features across poses.

### Required art library

Create local original illustrations or SVG components for:
- Learning objects.
- Numbers and shapes.
- Fantasy props.
- Story environments.
- Scene decorations.
- Learning path icons.
- Completion illustrations.
- Feedback expressions.

No system emoji as final game artwork.

No mismatched collection of random icon styles or externally hotlinked images.

Build reusable asset components and an asset manifest.

If real illustration or animation-generation tools are accessible, use them for original assets and retain source/export information.

If not, create meaningful custom SVG artwork rather than inserting placeholders or claiming that missing assets are finished.

### Motion

Implement coherent motion patterns:
- Mowja walking between path nodes.
- Gentle idle animation.
- Selecting and manipulating learning objects.
- A magical gate reacting to progress.
- Character feedback.
- Story transitions.
- Level completion.

Motion must be short, interruptible, and optional under reduced-motion settings.

Do not prioritize animation spectacle over clarity or performance.

---

# 5. LEARNING ENGINE — TEACH BEFORE TESTING

This is the most important architectural requirement.

**Takka must teach new concepts before assessing whether children know them.**

Never introduce unfamiliar content exclusively through a multiple-choice guessing exercise.

The core learning model must distinguish:

1. `INTRODUCE` — introduce a new concept through visuals, audio, and a simple explanation.
2. `MODEL` — demonstrate a complete example.
3. `GUIDED` — let the child practice with guidance.
4. `INDEPENDENT` — provide a genuinely new unassisted example.
5. `APPLY` — use the concept in a meaningful activity or story.
6. `REMEDIATE` — explain an error and offer a different equivalent example.
7. `REVIEW` — revisit the concept later using a fresh example.
8. `TRANSFER` — demonstrate understanding in a different context.

These are educational roles, not a mandatory fixed sequence for every concept.

The lesson composer should select appropriate activities based on the skill, the learner's state, and the narrative.

### Flexible lesson length

Remove the old requirement of five questions per level.

A lesson can contain a variable number of interactions.

A short concept may need only a few activities.

A complex concept may need several guided examples and independent checks.

Children must be able to stop at meaningful checkpoints.

Avoid forcing 25 consecutive questions in one session.

### Evidence rules

- Completing a lesson is not the same as mastering a skill.
- Correct answers obtained through hints do not count as fully independent evidence.
- Repeating the exact same example does not produce fresh evidence.
- A corrective answer after a revealed explanation is practice, not an independent mastery demonstration.
- Track example families and transfer evidence.
- Use distinct, independent attempts across different sessions and days before marking a skill as mastered.
- Keep mastery thresholds configurable and subject to educational review.

### Feedback rules

After an error:
- Acknowledge the attempt without punishment.
- Explain the missing concept in child-friendly form.
- Present a related but genuinely new practice example.
- Never create an endless retry loop.
- Allow stopping and resuming.

Immediate teaching and delayed retention checks are different systems. Implement both.

---

# 6. INTERACTION AND MINI-GAME ENGINE

Build a reusable activity rendering engine, not hundreds of one-off React screens.

Support a meaningful initial library of distinct interactions, including:

- Visual identification.
- Audio-to-image identification.
- Tapping and counting objects.
- Dragging items into containers.
- Building quantities.
- Matching pairs.
- Sorting and classification.
- Ordering sequences.
- Completing patterns.
- Tracing or marking objects.
- Finding an error.
- Comparing groups.
- Reconstructing words or short phrases.
- Selecting paths using reasoning.
- Story-based choices.
- Simple science observation and cause/effect.

Each activity type must specify:
- Educational purpose.
- Data schema.
- Visible scene data.
- Interaction rules.
- Answer validation.
- Hint behavior.
- Accessibility alternatives.
- Feedback.
- Asset requirements.
- Evidence eligibility.

Do not render every activity as a generic multiple-choice quiz.

Do not expose answer keys, developer notes, or hidden semantic identifiers in child-facing scene data.

Make illustrations pedagogically accurate: the number of displayed objects, their sequence, and their interactive behavior must match the authored activity.

Provide safe alternatives if drag interactions are difficult for some children.

---

# 7. FIVE LEARNING DOMAINS

The long-term learning product supports:

1. Arabic foundational literacy.
2. Mathematics.
3. Foundational English.
4. Science and observation.
5. Islamic education.

Design a shared engine but separate content validation rules for each domain.

### Arabic

Build letter recognition, sound awareness, letter forms, word construction, and early reading progression.

Do not confuse the first written letter of a word with its first spoken phoneme.

Render Arabic script correctly, including joining, directionality, and diacritics when educationally necessary.

### Mathematics

Build number sense with meaningful visual quantities, counting, matching, comparison, patterns, and early operations.

Do not teach counting through visually ambiguous images.

### English

Assume the child may know no English at all.

For example, teach "home" with an image, Arabic explanation, and local pronunciation audio before testing the word in a new example.

Reading an English word must not be the only way to understand a listening lesson.

### Science

Use concrete observations, simple exploration, and evidence-based explanations.

Separate observations from conclusions, and avoid revealing the answer in the scene description.

### Islamic education

Use respectful, age-appropriate, accurately sourced materials.

Do not invent religious rulings, scripture, or attributed statements.

Keep fictional fantasy mechanisms clearly separate from factual religious teachings.

Flag content requiring qualified human review.

---

# 8. STORY AND LESSON INTEGRATION

Stories must create a reason to learn, rather than simply decorate quizzes.

Example:

Mowja discovers a bridge powered by crystals.

Addoud introduces counting by demonstrating how to group crystals.

The child first observes, then builds a quantity, then applies the skill to a new bridge mechanism.

Successful application causes a visible story event.

Later, the concept returns in a different environment.

Build a narrative event system where lesson outcomes trigger visual consequences.

Create at least three connected mini-adventures in the first playable fantasy region.

Each adventure should:
- Have a beginning, problem, meaningful learning activities, and a satisfying conclusion.
- Introduce or revisit specific skills.
- Contain short character exchanges.
- Support replay and skipping cutscenes.
- Be independently understandable after an absence.

Avoid random educational activities inserted only to meet a numerical quota.

---

# 9. AUDIO AND SOUND SYSTEM

Audio is a core teaching tool for early readers.

Create a dedicated audio architecture supporting:
- Arabic instructions.
- English pronunciation.
- Short character dialogue.
- Optional sound effects.
- Replay buttons.
- Separate voice and effects volume.
- Mute and reduced-sensory settings.
- Offline playback.
- Clear asset licensing and provenance.

Each educational utterance needs:
- A stable audio ID.
- Script.
- Language.
- Speaker.
- File reference.
- Playback purpose.
- Pronunciation review status.

If audio-generation or recording tools are actually available, create original local assets and test them.

Do not silently rely on an internet TTS API.

Do not claim a beginner listening lesson is complete if its necessary local audio is missing.

When a required asset cannot be produced, mark the lesson as incomplete and record the blocker.

---

# 10. LANDING PAGE, ONBOARDING, AND GAME PATH

Build a proper child-friendly opening experience.

### Landing / start screen

The first screen should feel like a fantasy game:
- Mowja appears in a colorful fantasy environment.
- Gentle original idle animation.
- A clear start/continue action.
- An optional short visual introduction to the world.
- No forced login.
- No advertising.
- Fast loading and offline compatibility.

### First playable experience

The child should quickly understand:
- Who Mowja is.
- What they are helping her do.
- How to interact.
- What they will learn.
- How to stop or continue.

### Progression path

Create a readable, mobile-first winding path through the fantasy world.

Mowja moves between nodes when appropriate.

Different chapters have recognizable visual environments while retaining consistent interaction patterns.

The current lesson, completed lessons, available reviews, and locked future content must be clearly distinguishable.

Do not resurrect the old island navigation.

Do not artificially display hundreds of empty or unimplemented lesson nodes.

---

# 11. CONTENT RESEARCH AND THE TALOZA / DOT HANDOFF

A specialized Curriculum & Content Agent is responsible for producing educational activities.

The agent should:
1. Research credible educational sources.
2. Build a prerequisite skill graph.
3. Identify the learning objective of each lesson.
4. Produce original questions and interactions.
5. Provide examples for teaching and correction.
6. Define transfer and spaced-review candidates.
7. Validate answer keys.
8. Detect ambiguity, repetition, and accidental answer clues.
9. Link story situations to learning objectives.
10. Record content sources and review status.

### Collaboration with Taloza (ChatGPT Dot)

Taloza is an existing external content collaborator.

If an actual authorized integration or shared workspace with Taloza is available, use it according to the tool's permissions.

Otherwise, **do not pretend to communicate with Taloza**.

Implement a structured, file-based content exchange workflow so independently generated Taloza output can be imported.

Define:
- A content authoring schema.
- A skill-map schema.
- A source register.
- An import validator.
- An educational audit report.
- A changelog.
- A review queue.

Suggested exchange area:

`content/authoring/inbox/`

`content/authoring/validated/`

`content/authoring/rejected/`

Codex may produce initial content internally, but it must clearly distinguish researched, independently verified, and human-reviewed material.

Use existing V2/V3 questions only as examples of previously attempted content. They are not automatically approved.

---

# 12. AUTONOMOUS AGENT TEAM

If the environment supports real subagents or parallel worktrees, coordinate specialized agents.

If not, execute the same work as distinct internal workstreams with written outputs and separate review passes.

Do not invent successful agent execution.

### A. Chief Architect / Orchestrator

Owns:
- Product coherence.
- System architecture.
- Task graph and dependencies.
- Integration.
- Quality gates.
- Final review.

### B. Learning Science & Curriculum Agent

Owns:
- Skill prerequisites.
- Lesson objectives.
- Scaffolding.
- Educational validation.
- Evidence quality.
- Content source review.

### C. Narrative & Game Design Agent

Owns:
- Story bible.
- Dialogue.
- Quest progression.
- Activity-to-story connections.
- Mini-game specifications.

### D. Character Art & UI Agent

Owns:
- Original characters.
- Style guide.
- Asset library.
- Layouts.
- Motion language.
- Responsive visual quality.

### E. Audio & Motion Agent

Owns:
- Narration scripts.
- Audio manifests.
- Local playback.
- Sound effects.
- Character animation states.
- Sensory settings.

### F. Engine & Offline Systems Agent

Owns:
- Component architecture.
- Learning state machine.
- Activity renderer.
- Local persistence.
- Offline packaging.
- Profile migration.
- Backup and restore.

### G. Independent QA & Child UX Agent

Owns:
- Automated tests.
- Educational defect detection.
- Accessibility.
- Responsive screenshot comparison.
- Asset completeness.
- Regression testing.
- Security and privacy checks.

Each agent must use the same architecture, schemas, character bible, and design tokens.

No agent may introduce an incompatible data model without approval from the Chief Architect.

Keep parallel changes isolated and integrate only after compatibility checks.

---

# 13. TARGET IMPLEMENTATION SCOPE

Deliver an integrated, credible first release of the Takka 2.0 system.

**The objective is product completeness within a meaningful first-world scope, not arbitrary content volume.**

Build:
- Full opening experience.
- Child profiles.
- Fantasy learning path.
- Original character components.
- Story scene player.
- Lesson composer.
- Reusable interaction engine.
- Teaching and guided-practice flows.
- Independent assessment.
- Error remediation.
- Delayed review.
- Local progress and mastery evidence.
- Parent-facing progress summary.
- Offline-ready assets.
- Backup and restore.
- Consistent responsive UI.
- Automated content validation.

Produce a substantial initial playable content set across all five learning domains.

Target approximately **15–20 carefully authored lessons** in the first fantasy region, distributed sensibly across the subjects and connected through at least three mini-adventures.

This target is not a license to create filler content. If the educational validation gate cannot be satisfied, report the exact deficiency instead of manufacturing additional low-quality questions.

The future architecture should support many worlds, hundreds of lessons, and larger content packs without requiring core-engine rewrites.

Do not promise that every subject or every future unit is complete if it is not.

---

# 14. TECHNOLOGY AND IMPLEMENTATION PRINCIPLES

Audit the current stack before selecting the rebuild architecture.

Prefer proven, lightweight technologies suitable for:
- React/TypeScript where appropriate.
- Offline PWA or the current validated Android packaging approach.
- Local-first persistent storage.
- SVG-based graphics.
- Hardware-friendly 2D animation.
- Deterministic lesson rendering and answer checking.

Reuse reliable existing Takka modules when this reduces risk.

Avoid adding large dependencies unless they meaningfully improve the experience.

Document dependency licenses and offline behavior.

Use stable activity IDs, versioned content schemas, atomic state updates, and migrations that preserve old progress.

Keep the correctness engine separate from the visible rendering engine.

Do not fabricate asset files or silently substitute placeholders for required learning content.

---

# 15. QUALITY GATES — NO FAKE COMPLETION

Every feature must pass the relevant acceptance gates.

### Educational correctness

- New knowledge is introduced before assessment.
- Learning objectives match the activities.
- The answer key is correct.
- No leaked answer in prompts or illustrations.
- Teaching and independent evidence are distinct.
- Remediation uses a fresh equivalent example.
- Transfer is meaningful.
- Spaced-review eligibility is correct.

### Visual coherence

- All major art follows the Takka style guide.
- No system emoji substitutes.
- Character proportions remain consistent.
- Arabic text renders correctly.
- Game objects have large enough interactive targets.
- No visual clipping on narrow screens.
- Backgrounds never obscure lesson content.

### Technical reliability

- Typecheck and build pass.
- Unit and integration tests pass.
- No accidental data loss.
- Profile isolation works.
- Resume works during questions, stories, and corrections.
- Offline reloading works.
- Asset loading has been tested without network.
- Old data is not destructively overwritten.
- Reduced motion works.
- Dependencies are reviewed.

### Real-device and educational validation

Prepare a concrete test protocol for:
- A lower-end Android device.
- A child who cannot read instructions independently.
- A teacher reviewing educational accuracy.
- A caregiver testing profile and backup flows.

Never claim these human or physical-device tests occurred unless they actually occurred.

---

# 16. THE AUTONOMOUS EXECUTION LOOP

This is a mandatory operating protocol.

Maintain a durable project state in the repository so work does not depend on remembering one long chat.

Create and continuously update:

- `docs/IMPLEMENTATION_STATUS.md`
- `docs/DECISION_LOG.md`
- `docs/QUALITY_GATES.md`
- `docs/BLOCKERS.md`
- `docs/AGENT_HANDOFFS.md`

## LOOP

Repeat the following cycle for every major subsystem:

**1. INSPECT**
- Read the current implementation and product specifications.
- Identify what already works.
- Identify defects, missing dependencies, and implementation risks.

**2. PLAN**
- Define a concrete, testable outcome.
- Identify affected modules.
- Define acceptance criteria.
- Allocate independent agent workstreams where genuinely supported.

**3. RESEARCH**
- Verify external facts, educational claims, and library choices.
- Record sources.
- Distinguish verified evidence from assumptions.

**4. DESIGN**
- Confirm the educational purpose, UX, visual assets, interaction states, and failure cases.
- Ensure the design is consistent with the global system.

**5. IMPLEMENT**
- Produce working code and actual assets.
- Integrate with existing modules.
- Add tests with the implementation.

**6. RUN**
- Execute available typechecks, tests, builds, and validators.
- Start the app and verify real user flows where execution tools allow.
- Capture screenshots at representative mobile sizes.

**7. CRITIQUE**
- Conduct a separate educational review.
- Conduct a visual review.
- Conduct an engineering review.
- Look for contradictions between story, content, art, audio, and app logic.

**8. REPAIR**
- Fix discovered failures and regressions.
- Do not hide failing tests.
- Do not weaken acceptance criteria merely to make tests pass.

**9. VERIFY**
- Re-run all relevant automated checks.
- Verify unchanged working features still work.
- Compare actual implementation against the acceptance criteria.

**10. RECORD**
- Update implementation state and decisions.
- Record completed work, unresolved defects, missing assets, and evidence.
- Commit coherent changes.

**11. CONTINUE**
- Select the next highest-priority dependency from the master plan.
- Repeat until the integrated target scope is complete, or an actual external blocker prevents progress.

## Loop discipline

- Do not stop after creating planning documents.
- Do not stop after a single landing page or example lesson.
- Do not spend the entire run on superficial polish while core learning remains broken.
- Do not expand the content bank before the underlying interaction types and validation are functional.
- Do not repeatedly rewrite working architecture without evidence.
- Avoid infinite perfection loops: prioritize correctness, educational usefulness, then visual polish.
- Respect actual execution, time, tool, and resource limits.
- Do not claim background execution or results that have not occurred.
- Ask for user intervention only when required by genuine external constraints, such as missing credentials, paid services, unavailable source material, or destructive operations.

If work must stop for a legitimate constraint, leave the repository runnable and provide the exact blocker and next action.

---

# 17. INTEGRATION AND FINAL ACCEPTANCE

The product is not complete because tests pass or because a large amount of code was written.

Demonstrate a genuine full learning journey:

1. A child opens Takka offline.
2. Mowja introduces the fantasy world.
3. The child starts an adventure.
4. A previously unknown concept is explicitly taught.
5. The child practices with guidance.
6. The child answers a new independent example.
7. If the child makes an error, the app teaches and corrects without punishment.
8. A story event visibly reflects meaningful progress.
9. Progress is saved.
10. The child can leave and resume.
11. A later review uses different material.
12. A caregiver can understand the child's progress.
13. The same engine works across multiple subjects and interaction types.

Verify the experience with actual running code, not only a diagram.

## Deliverables

- A functional Takka 2.0 build.
- Revised authoritative project documentation.
- A fully defined fantasy world and character bible.
- Original local art assets and reusable character states.
- A coherent game UI and animation system.
- A teaching-first learning engine.
- A substantial, validated initial content set.
- Three connected story adventures.
- Working progress, review, and correction.
- Offline assets and local storage.
- Audio assets wherever produced, plus an explicit manifest of any missing recordings.
- Automated tests and validation reports.
- Screenshots showing the main flows.
- Dependency/license audit.
- Content source and educational-review register.
- Migration and rollback instructions.
- A summary of known limitations.

Create a Draft Pull Request for review against the correct project integration branch.

Do not merge into the main branch or delete historical work.

## FINAL QUALITY STANDARD

Ask the following before claiming completion:

**Would a child who has never learned the concept understand what to do, learn something genuinely new, feel part of a delightful story, and be able to demonstrate that learning in a fresh example?**

If not, the implementation is not educationally complete.

**Begin by inspecting the repository and establishing the architecture, research, and product foundations. Then proceed through the autonomous execution loop into actual implementation and verification. Do not substitute another planning-only deliverable for the requested rebuild.**