import { beforeEach, describe, expect, it } from 'vitest'
import {
  chapterAmbienceProfile,
  computeBusGains,
  intensityGainScale,
  nextSoundVariation,
  resetSoundVariation,
  VOICE_LIMITS,
  VoicePool,
} from '../src/audio-mixer'
import { stopPacingBeat, trailLitPercent } from '../src/level-flow'
import type { Settings } from '../src/store'

const defaultSettings: Settings = {
  voice: 0.85,
  effects: 0.4,
  music: 0.4,
  quiet: false,
  muted: false,
}

describe('Priority Audio Mixer, Variation, Adaptive Ambience & Level Flow', () => {
  beforeEach(() => {
    resetSoundVariation()
  })

  it('computes priority-based bus ducking for voice, English listening, quiet, and muted modes', () => {
    const normal = computeBusGains(defaultSettings, { track: 'valley', speaking: false })
    const ducked = computeBusGains(defaultSettings, { track: 'valley', speaking: true })
    expect(ducked.music).toBeLessThan(normal.music)
    expect(ducked.ambient).toBeLessThan(normal.ambient)
    expect(ducked.tactile).toBeLessThan(normal.tactile)
    expect(ducked.feedback).toBe(normal.feedback)

    const listening = computeBusGains(defaultSettings, { track: 'valley', speaking: false, englishListening: true })
    expect(listening.music).toBeLessThan(0.02)

    const muted = computeBusGains({ ...defaultSettings, muted: true }, { track: 'valley', speaking: false })
    expect(muted).toEqual({ voice: 0, feedback: 0, tactile: 0, music: 0, ambient: 0 })
  })

  it('caps polyphony and steals oldest tactile slots first when feedback arrives', () => {
    const stolen: string[] = []
    const pool = new VoicePool<string>(handle => stolen.push(handle))

    for (let i = 1; i <= VOICE_LIMITS.tactile; i++) {
      expect(pool.acquire('tactile', `tap-${i}`)).not.toBeNull()
    }
    expect(pool.activeCount('tactile')).toBe(VOICE_LIMITS.tactile)

    // Next tactile tap steals oldest tactile voice cleanly
    pool.acquire('tactile', 'tap-5')
    expect(pool.activeCount('tactile')).toBe(VOICE_LIMITS.tactile)
    expect(stolen).toContain('tap-1')

    // Feedback voices are never blocked by tactile spam
    const fb1 = pool.acquire('feedback', 'correct-1')
    const fb2 = pool.acquire('feedback', 'correct-2')
    expect(fb1).not.toBeNull()
    expect(fb2).not.toBeNull()
    expect(pool.activeCount()).toBeLessThanOrEqual(VOICE_LIMITS.total)
  })

  it('produces round-robin pitch & gain variation to avoid machine-gun repetition', () => {
    const samples = Array.from({ length: 4 }, () => nextSoundVariation('sfx:tap', false))
    expect(new Set(samples.map(s => s.playbackRate)).size).toBe(4)
    for (const s of samples) {
      expect(s.playbackRate).toBeGreaterThan(0.95)
      expect(s.playbackRate).toBeLessThan(1.06)
    }

    const tuned = nextSoundVariation('sfx:crystal-1', true)
    expect(Math.abs(tuned.cents)).toBeLessThanOrEqual(6)
  })

  it('provides distinct adaptive ambience profiles per connected chapter and pacing beats per stop', () => {
    const ch1 = chapterAmbienceProfile(1)
    const ch2 = chapterAmbienceProfile(2)
    const ch3 = chapterAmbienceProfile(3)
    expect(ch1.baseNotesHz).not.toEqual(ch2.baseNotesHz)
    expect(ch2.baseNotesHz).not.toEqual(ch3.baseNotesHz)
    expect(intensityGainScale('celebrate')).toBeGreaterThan(intensityGainScale('calm'))

    expect(stopPacingBeat(0).key).toBe('orient')
    expect(stopPacingBeat(3).key).toBe('peak')
    expect(stopPacingBeat(4).key).toBe('finale')
    expect(trailLitPercent(0, 5)).toBeLessThan(trailLitPercent(3, 5))
    expect(trailLitPercent(5, 5)).toBe(100)
  })
})
