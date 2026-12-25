export type MiniGameId =
  | 'memory-match'
  | 'sorting-baskets'
  | 'little-detective'
  | 'fraction-restaurant'
  | 'pattern-train'
  | 'word-factory'
  | 'vocabulary-doors'
  | 'treasure-balance'
  | 'multiplication-maze'
  | 'shadow-laboratory'

export type EducationalSubject = 'ar' | 'en' | 'math' | 'science' | 'general'

export type WorldTier = 1 | 2 | 3 | 4 | 5

export type DifficultyLevel = 'intro' | 'basic' | 'intermediate' | 'advanced' | 'master'

export interface EducationalSkillRef {
  id: string
  subject: EducationalSubject
  titleAr: string
  /** Related Takka Valley lesson IDs for skill reinforcement */
  relatedLessons: readonly string[]
}

export interface MiniGameLevel<TContent = unknown> {
  id: string
  gameId: MiniGameId
  world: WorldTier
  stage: number
  difficulty: DifficultyLevel
  subject: EducationalSubject
  skillId: string
  title: string
  objective: string
  instruction: string
  hint?: string
  dir?: 'rtl' | 'ltr' | 'auto'
  content: TContent
  /** Deterministic expected completion description for validation */
  successSummary: string
}

export interface MiniGameDefinition<TContent = unknown> {
  id: MiniGameId
  title: string
  subtitle: string
  iconPath: string
  accent: string
  subjects: readonly EducationalSubject[]
  skills: readonly EducationalSkillRef[]
  levels: readonly MiniGameLevel<TContent>[]
}

export interface MiniGameLevelRecord {
  completedAt: string
  bestStars: 1 | 2 | 3
  attempts: number
}

export type MiniGameProgressMap = Partial<Record<MiniGameId, Record<string, MiniGameLevelRecord>>>

export interface GameResult {
  gameId: MiniGameId
  levelId: string
  skillId: string
  stars: 1 | 2 | 3
  mistakes: number
  hintsUsed: number
  durationMs: number
}

export interface MiniGameSession {
  gameId: MiniGameId
  levelId: string
  startedAt: number
  mistakes: number
  hintsUsed: number
  phase: 'intro' | 'playing' | 'completed'
}

export interface AssetManifestEntry {
  id: string
  path: string
  gameId: MiniGameId | 'shared'
  width: number
  height: number
  format: 'png' | 'jpg' | 'webp' | 'svg'
  usage: string
}
