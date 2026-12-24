import type { Pose } from './Character'
import type { LearningState } from './engine'
import type { EconomyState } from './gems-store'
import { lessonStatus } from './engine'
import type { Activity, Lesson, Role } from './schema'
import { stageCount } from './stages'
import type { Stage } from './stages'
import { KNOWN_TAG_IDS } from './dialogue-registry'
import { DIALOGUE_LOC, formatDialogueText } from './dialogue-loc'
import type { HouseRoomId } from './food-catalog'
import { MAX_FEEDS_PER_DAY, careStatusInfo, dailyCareGoalsFor, syncCareForDay } from './care-store'

export type HeroSpeaker = Lesson['hero']

export type DialoguePointId =
  | 'home.greeting'
  | 'map.arrival'
  | 'play.bark'
  | 'play.consolation'
  | 'room.greeting'

export type DialogueChoice = {
  id: string
  locKey: string
  setTags?: readonly string[]
  clearTags?: readonly string[]
}

export type DialogueVariant = {
  id: string
  locKey: string
  speaker: HeroSpeaker
  mood: Pose
  condition: string
}

export type DialogueChain = {
  pointId: DialoguePointId
  variants: readonly DialogueVariant[]
  choices?: readonly DialogueChoice[]
}

export type DialogueResolution = {
  pointId: DialoguePointId
  variantId: string
  locKey: string
  text: string
  speaker: HeroSpeaker
  mood: Pose
  choices: readonly { id: string; label: string; setTags?: readonly string[]; clearTags?: readonly string[] }[]
}

// ============================================================================
// Safe Expression Parser & Evaluator (no eval / no arbitrary code execution)
// Supports: has(tag:id), AND, OR, NOT, and parentheses (...)
// ============================================================================

type ExprNode =
  | { type: 'true' }
  | { type: 'has'; tag: string }
  | { type: 'not'; child: ExprNode }
  | { type: 'and'; left: ExprNode; right: ExprNode }
  | { type: 'or'; left: ExprNode; right: ExprNode }

type Token =
  | { kind: 'AND' | 'OR' | 'NOT' | 'LPAREN' | 'RPAREN' }
  | { kind: 'HAS'; tag: string }

function tokenizeCondition(expr: string): Token[] {
  const tokens: Token[] = []
  let i = 0
  while (i < expr.length) {
    const ch = expr[i]
    if (/\s/.test(ch)) {
      i++
      continue
    }
    if (ch === '(') {
      tokens.push({ kind: 'LPAREN' })
      i++
      continue
    }
    if (ch === ')') {
      tokens.push({ kind: 'RPAREN' })
      i++
      continue
    }
    if (expr.slice(i, i + 4) === 'has(') {
      const end = expr.indexOf(')', i + 4)
      if (end === -1) throw new Error(`Unclosed has(...) in condition "${expr}"`)
      const tag = expr.slice(i + 4, end).trim()
      if (!tag) throw new Error(`Empty tag inside has() in condition "${expr}"`)
      tokens.push({ kind: 'HAS', tag })
      i = end + 1
      continue
    }
    const wordMatch = /^[A-Za-z]+/.exec(expr.slice(i))
    if (wordMatch) {
      const word = wordMatch[0].toUpperCase()
      if (word === 'AND' || word === 'OR' || word === 'NOT') {
        tokens.push({ kind: word })
        i += wordMatch[0].length
        continue
      }
    }
    throw new Error(`Unexpected token near "${expr.slice(i, i + 16)}" in condition "${expr}"`)
  }
  return tokens
}

export function parseCondition(expr: string): ExprNode {
  const trimmed = expr.trim()
  if (!trimmed) return { type: 'true' }
  const tokens = tokenizeCondition(trimmed)
  let pos = 0

  const peek = () => tokens[pos]
  const consume = () => tokens[pos++]

  function parseOr(): ExprNode {
    let left = parseAnd()
    while (peek()?.kind === 'OR') {
      consume()
      left = { type: 'or', left, right: parseAnd() }
    }
    return left
  }

  function parseAnd(): ExprNode {
    let left = parseNot()
    while (peek()?.kind === 'AND') {
      consume()
      left = { type: 'and', left, right: parseNot() }
    }
    return left
  }

  function parseNot(): ExprNode {
    if (peek()?.kind === 'NOT') {
      consume()
      return { type: 'not', child: parseNot() }
    }
    return parsePrimary()
  }

  function parsePrimary(): ExprNode {
    const tok = consume()
    if (!tok) throw new Error(`Unexpected end of condition "${expr}"`)
    if (tok.kind === 'HAS') return { type: 'has', tag: tok.tag }
    if (tok.kind === 'LPAREN') {
      const inner = parseOr()
      const close = consume()
      if (!close || close.kind !== 'RPAREN') throw new Error(`Missing closing ')' in condition "${expr}"`)
      return inner
    }
    throw new Error(`Unexpected token "${tok.kind}" in condition "${expr}"`)
  }

  const ast = parseOr()
  if (pos < tokens.length) throw new Error(`Unexpected trailing tokens in condition "${expr}"`)
  return ast
}

function collectAstTags(node: ExprNode, out: Set<string>) {
  if (node.type === 'has') out.add(node.tag)
  else if (node.type === 'not') collectAstTags(node.child, out)
  else if (node.type === 'and' || node.type === 'or') {
    collectAstTags(node.left, out)
    collectAstTags(node.right, out)
  }
}

export function collectConditionTags(expr: string): string[] {
  const out = new Set<string>()
  collectAstTags(parseCondition(expr), out)
  return [...out]
}

function evalAst(node: ExprNode, tags: ReadonlySet<string>): boolean {
  switch (node.type) {
    case 'true': return true
    case 'has': return tags.has(node.tag)
    case 'not': return !evalAst(node.child, tags)
    case 'and': return evalAst(node.left, tags) && evalAst(node.right, tags)
    case 'or': return evalAst(node.left, tags) || evalAst(node.right, tags)
  }
}

const compiledCache = new Map<string, ExprNode>()

export function evaluateCondition(expr: string, tags: ReadonlySet<string>): boolean {
  let ast = compiledCache.get(expr)
  if (!ast) {
    ast = parseCondition(expr)
    compiledCache.set(expr, ast)
  }
  return evalAst(ast, tags)
}

// ============================================================================
// World / Gameplay State -> Flat Tag Set Builder
// ============================================================================

export type DialogueTagContext = {
  learning: LearningState
  economy: EconomyState
  stages: readonly Stage[]
  lessons: readonly Lesson[]
  day: string
  dueCount?: number
  activeStage?: Stage
  activeLesson?: Lesson
  role?: Role
  streak?: number
  comeback?: boolean
  hasHintVisible?: boolean
  perfectSoFar?: boolean
  roomId?: HouseRoomId
  profileId?: string
}

const ROLE_TAG: Record<Role, string> = {
  INTRODUCE: 'role:introduce',
  MODEL: 'role:model',
  GUIDED: 'role:guided',
  INDEPENDENT: 'role:independent',
  APPLY: 'role:apply',
  REMEDIATE: 'role:remediate',
  REVIEW: 'role:review',
  TRANSFER: 'role:transfer',
}

export function buildDialogueTags(ctx: DialogueTagContext): Set<string> {
  const tags = new Set<string>()
  const { learning, economy, stages, day } = ctx

  // 1. Persisted player choice / memory tags
  for (const tag of economy.dialogueTags ?? []) {
    if (KNOWN_TAG_IDS.has(tag)) tags.add(tag)
  }

  // 2. World chapter progression (Crystal Bridge = stages[0], Lantern Library = stages[1], Sky Garden = stages[2])
  const completedCount = Object.keys(learning.completed).length
  if (completedCount === 0) tags.add('state:first_visit')
  else tags.add('state:returning_player')

  if (stages[0] && stageCount(stages[0], learning.completed) > 0) tags.add('chapter:bridge_started')
  if (stages[0] && stageCount(stages[0], learning.completed) === stages[0].levels.length) tags.add('chapter:bridge_lit')
  if (stages[1] && stageCount(stages[1], learning.completed) === stages[1].levels.length) tags.add('chapter:library_lit')
  if (stages[2] && stageCount(stages[2], learning.completed) === stages[2].levels.length) tags.add('chapter:garden_lit')
  if (stages.length > 0 && stages.every(s => stageCount(s, learning.completed) === s.levels.length)) {
    tags.add('valley:all_lit')
  }

  // 3. Session state tags
  if (learning.active) tags.add('state:has_active_lesson')
  if ((ctx.dueCount ?? 0) > 0) tags.add('state:due_reviews')
  if ((ctx.streak ?? 0) >= 3) tags.add('state:streak_hot')
  if (ctx.comeback) tags.add('state:comeback')
  if (ctx.hasHintVisible) tags.add('state:needs_hint')
  if (ctx.perfectSoFar) tags.add('state:perfect_run')

  // 4. Active lesson & role tags
  if (ctx.activeLesson) {
    tags.add(`hero:${ctx.activeLesson.hero}`)
    if (lessonStatus(learning, ctx.activeLesson).mastered) tags.add('state:lesson_mastered')
  }
  if (ctx.role) tags.add(ROLE_TAG[ctx.role])

  // 5. Active stage tags (map view)
  if (ctx.activeStage) {
    const s = ctx.activeStage
    const count = stageCount(s, learning.completed)
    const anyAvailable = s.levels.some(lvl => lvl.prerequisite.every(id => Object.hasOwn(learning.completed, id)))
    if (count === s.levels.length) tags.add('stage:cleared')
    else if (!anyAvailable) tags.add('stage:locked')
    else if (count > 0) tags.add('stage:in_progress')
    tags.add(`stage:chapter_${s.chapter}`)
  }

  // 6. Mowja's house & care tags
  if (ctx.roomId) tags.add(`room:${ctx.roomId}`)
  const care = syncCareForDay(economy.care, day)
  const careInfo = careStatusInfo(care)
  if (careInfo.mood === 'happy') tags.add('care:happy')
  else if (careInfo.mood === 'sleepy') tags.add('care:sleepy')
  if (careInfo.needsAttention) tags.add('care:hungry')
  if (care.fedToday >= MAX_FEEDS_PER_DAY) tags.add('care:fed_full')
  if (ctx.profileId) {
    const goals = dailyCareGoalsFor(ctx.profileId, day)
    if (goals.every(g => care.goalsDone.includes(g.id))) tags.add('care:goals_done')
  }

  return tags
}

// ============================================================================
// Priority-Ordered Fallback Chain Resolver
// ============================================================================

export function resolveDialogueChain(
  chains: Readonly<Record<DialoguePointId, DialogueChain>>,
  pointId: DialoguePointId,
  tags: ReadonlySet<string>,
  params: Readonly<Record<string, string | number>> = {},
): DialogueResolution {
  const chain = chains[pointId]
  let selected = chain.variants[chain.variants.length - 1]
  for (const variant of chain.variants) {
    if (evaluateCondition(variant.condition, tags)) {
      selected = variant
      break
    }
  }
  return {
    pointId,
    variantId: selected.id,
    locKey: selected.locKey,
    text: formatDialogueText(selected.locKey, params),
    speaker: selected.speaker,
    mood: selected.mood,
    choices: (chain.choices ?? []).map(c => ({
      id: c.id,
      label: formatDialogueText(c.locKey, params),
      setTags: c.setTags,
      clearTags: c.clearTags,
    })),
  }
}

export function applyDialogueChoiceTags(
  currentTags: readonly string[] | undefined,
  choice: { setTags?: readonly string[]; clearTags?: readonly string[] },
): string[] {
  const next = new Set((currentTags ?? []).filter(tag => KNOWN_TAG_IDS.has(tag)))
  for (const tag of choice.clearTags ?? []) next.delete(tag)
  for (const tag of choice.setTags ?? []) {
    if (KNOWN_TAG_IDS.has(tag)) next.add(tag)
  }
  return [...next].slice(0, 48)
}

// ============================================================================
// Automated Validation Pipeline (Catches broken conditions, missing keys,
// unreachable variants, and localization length budget overruns)
// ============================================================================

export function validateDialogueSystem(chains: Readonly<Record<DialoguePointId, DialogueChain>>): string[] {
  const errors: string[] = []
  const usedLocKeys = new Set<string>()
  const sampleParams: Record<string, string | number> = {
    count: 12,
    stage: 'مرصد مكتبة الفوانيس',
    lesson: 'بلّورات الجسر',
    landmark: 'قاعة الفوانيس المعلّقة',
  }

  for (const [key, chain] of Object.entries(chains)) {
    if (chain.pointId !== key) {
      errors.push(`Dialogue chain key "${key}" does not match pointId "${chain.pointId}"`)
    }
    if (!chain.variants.length) {
      errors.push(`Dialogue chain "${key}" has no variants`)
      continue
    }

    let seenUnconditional = false
    for (const [index, variant] of chain.variants.entries()) {
      const where = `${key}#${variant.id}`
      if (seenUnconditional) {
        errors.push(`${where} is unreachable because a previous variant has an empty default condition`)
      }
      if (!DIALOGUE_LOC[variant.locKey]) {
        errors.push(`${where} references missing localization key "${variant.locKey}"`)
      } else {
        usedLocKeys.add(variant.locKey)
      }
      try {
        const refs = collectConditionTags(variant.condition)
        for (const tag of refs) {
          if (!KNOWN_TAG_IDS.has(tag)) {
            errors.push(`${where} references unregistered tag "${tag}"`)
          }
        }
      } catch (err) {
        errors.push(`${where} invalid condition: ${err instanceof Error ? err.message : String(err)}`)
      }
      if (!variant.condition.trim()) {
        seenUnconditional = true
      } else if (index === chain.variants.length - 1) {
        errors.push(`Dialogue chain "${key}" must end with an unconditional fallback variant (condition: "")`)
      }
    }

    for (const choice of chain.choices ?? []) {
      const where = `${key}/choice:${choice.id}`
      if (!DIALOGUE_LOC[choice.locKey]) {
        errors.push(`${where} references missing localization key "${choice.locKey}"`)
      } else {
        usedLocKeys.add(choice.locKey)
      }
      for (const tag of [...(choice.setTags ?? []), ...(choice.clearTags ?? [])]) {
        if (!KNOWN_TAG_IDS.has(tag)) {
          errors.push(`${where} references unregistered tag "${tag}"`)
        }
      }
    }
  }

  for (const [locKey, entry] of Object.entries(DIALOGUE_LOC)) {
    if (!usedLocKeys.has(locKey)) {
      errors.push(`Orphaned localization key "${locKey}" is not referenced by any dialogue chain`)
    }
    const rendered = formatDialogueText(locKey, sampleParams)
    if (!rendered.trim()) {
      errors.push(`Localization key "${locKey}" renders empty text`)
    }
    if (rendered.length > entry.maxChars) {
      errors.push(`Localization key "${locKey}" (${rendered.length} chars) exceeds maxChars (${entry.maxChars})`)
    }
  }

  return errors
}

export function activityRoleTag(activity?: Activity | null): Role | undefined {
  return activity?.role
}
