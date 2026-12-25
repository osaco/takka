import type { Settings } from './store'

export type AudioBus = 'voice' | 'feedback' | 'tactile' | 'music' | 'ambient'

export type SfxPriorityTier = 'feedback' | 'tactile'

export const BUS_PRIORITY: Readonly<Record<AudioBus, number>> = {
  voice: 100,
  feedback: 80,
  tactile: 40,
  music: 20,
  ambient: 15,
}

export const VOICE_LIMITS = {
  tactile: 4,
  feedback: 2,
  total: 6,
} as const

export type MusicIntensity = 'calm' | 'focused' | 'bright' | 'celebrate'

export type BusGainState = {
  voice: number
  feedback: number
  tactile: number
  music: number
  ambient: number
}

export function computeBusGains(
  settings: Settings,
  opts: {
    track: 'theme' | 'valley' | 'room' | 'minigames' | 'none'
    speaking: boolean
    englishListening?: boolean
  },
): BusGainState {
  if (settings.muted) {
    return { voice: 0, feedback: 0, tactile: 0, music: 0, ambient: 0 }
  }
  const voiceBase = Math.max(0, Math.min(1, settings.voice ?? 0.85))
  const sfxBase = settings.quiet ? 0 : Math.max(0, Math.min(1, settings.effects ?? 0.35))
  const musicBase = settings.quiet ? 0 : Math.max(0, Math.min(1, settings.music ?? 0.35))

  // Priority-based ducking:
  // Voice ducks music & ambient strongly and softens tactile taps; English listening ducks background near-silent cleanly.
  const voiceDuck = opts.speaking ? 0.22 : 1
  const listeningDuck = opts.englishListening ? 0.05 : 1
  const musicDuck = Math.min(voiceDuck, listeningDuck)
  const trackFactor = opts.track === 'theme' ? 0.85 : opts.track === 'valley' ? 0.45 : opts.track === 'room' ? 0.38 : opts.track === 'minigames' ? 0.42 : 0

  return {
    voice: voiceBase,
    feedback: sfxBase,
    tactile: Number((sfxBase * (opts.speaking ? 0.62 : 1)).toFixed(4)),
    music: Number((musicBase * trackFactor * musicDuck).toFixed(4)),
    ambient: Number((musicBase * 0.14 * musicDuck).toFixed(4)),
  }
}

// ============================================================================
// Voice Count Management & Priority-Based Voice Stealing
// ============================================================================

export type ActiveVoiceSlot<T = unknown> = {
  id: number
  tier: SfxPriorityTier
  startedAt: number
  handle: T
}

export class VoicePool<T = unknown> {
  private slots: ActiveVoiceSlot<T>[] = []
  private nextId = 1

  constructor(
    private readonly onSteal?: (handle: T) => void,
  ) {}

  activeCount(tier?: SfxPriorityTier): number {
    if (!tier) return this.slots.length
    return this.slots.filter(s => s.tier === tier).length
  }

  acquire(tier: SfxPriorityTier, handle: T, now = Date.now()): number | null {
    const tierLimit = tier === 'feedback' ? VOICE_LIMITS.feedback : VOICE_LIMITS.tactile

    // Enforce per-tier cap first
    while (this.activeCount(tier) >= tierLimit) {
      if (!this.evictOldest(tier)) return null
    }

    // Enforce global cap; feedback may steal oldest tactile slot before failing
    while (this.slots.length >= VOICE_LIMITS.total) {
      const victimTier: SfxPriorityTier | undefined =
        tier === 'feedback' && this.activeCount('tactile') > 0 ? 'tactile' : tier === 'tactile' ? 'tactile' : undefined
      if (!this.evictOldest(victimTier)) return null
    }

    const id = this.nextId++
    this.slots.push({ id, tier, startedAt: now, handle })
    return id
  }

  release(id: number): void {
    const idx = this.slots.findIndex(s => s.id === id)
    if (idx >= 0) this.slots.splice(idx, 1)
  }

  clear(): T[] {
    const handles = this.slots.map(s => s.handle)
    this.slots = []
    return handles
  }

  private evictOldest(preferredTier?: SfxPriorityTier): boolean {
    const idx = preferredTier
      ? this.slots.findIndex(s => s.tier === preferredTier)
      : 0
    if (idx < 0 || idx >= this.slots.length) return false
    const [removed] = this.slots.splice(idx, 1)
    this.onSteal?.(removed.handle)
    return true
  }
}

// ============================================================================
// Anti-Repetition Round-Robin Pitch & Gain Variation
// ============================================================================

const TACTILE_DETUNE_CENTS = [-42, 18, -16, 44, -28, 56] as const
const TUNED_SHIMMER_CENTS = [-6, 4, -3, 6, 0] as const
const GAIN_SWING = [0.95, 1.03, 0.98, 1.05, 0.94, 1.01] as const

const roundRobinState = new Map<string, number>()

export type SoundVariation = {
  cents: number
  playbackRate: number
  gainMultiplier: number
}

export function nextSoundVariation(key: string, tuned = false): SoundVariation {
  const index = roundRobinState.get(key) ?? 0
  roundRobinState.set(key, index + 1)
  const palette = tuned ? TUNED_SHIMMER_CENTS : TACTILE_DETUNE_CENTS
  const cents = palette[index % palette.length]
  const playbackRate = Number(Math.pow(2, cents / 1200).toFixed(4))
  const gainMultiplier = GAIN_SWING[index % GAIN_SWING.length]
  return { cents, playbackRate, gainMultiplier }
}

export function resetSoundVariation(): void {
  roundRobinState.clear()
}

// ============================================================================
// Adaptive Vertical Chapter Ambience Profile
// ============================================================================

export type ChapterAmbienceProfile = {
  chapter: 1 | 2 | 3
  label: string
  baseNotesHz: readonly number[]
  brightNotesHz: readonly number[]
  waveform: OscillatorType
}

export function chapterAmbienceProfile(chapter: 1 | 2 | 3): ChapterAmbienceProfile {
  if (chapter === 1) {
    return {
      chapter: 1,
      label: 'Crystal Bridge Shimmer',
      baseNotesHz: [261.63, 392.0],
      brightNotesHz: [523.25, 659.25],
      waveform: 'sine',
    }
  }
  if (chapter === 2) {
    return {
      chapter: 2,
      label: 'Lantern Library Warmth',
      baseNotesHz: [220.0, 329.63],
      brightNotesHz: [440.0, 587.33],
      waveform: 'triangle',
    }
  }
  return {
    chapter: 3,
    label: 'Sky Garden Breeze',
    baseNotesHz: [246.94, 369.99],
    brightNotesHz: [493.88, 739.99],
    waveform: 'sine',
  }
}

export function intensityGainScale(intensity: MusicIntensity): number {
  switch (intensity) {
    case 'calm': return 0.7
    case 'focused': return 1.0
    case 'bright': return 1.2
    case 'celebrate': return 1.35
  }
}
