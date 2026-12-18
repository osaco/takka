/**
 * Procedural Web Audio API sound effects for Mowja's House (100% offline, zero external files).
 * Replaces quiz cheer voices during feeding/bathing/napping so Mowja never says "إجابة صحيحة" when eating!
 */
import type { Settings } from './store'

export type CareSfxKind = 'chomp' | 'bubbles' | 'lullaby' | 'giggle' | 'place-decor'

let sharedCtx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  if (!sharedCtx) {
    try {
      sharedCtx = new Ctor()
    } catch {
      return null
    }
  }
  if (sharedCtx.state === 'suspended') {
    void sharedCtx.resume().catch(() => {})
  }
  return sharedCtx
}

function tone(
  ctx: AudioContext,
  start: number,
  dur: number,
  freqStart: number,
  freqEnd: number,
  type: OscillatorType,
  gainPeak: number,
) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freqStart, start)
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), start + dur)
  }
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.linearRampToValueAtTime(gainPeak, start + Math.min(0.025, dur * 0.3))
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(start)
  osc.stop(start + dur + 0.02)
}

export function playCareSfx(kind: CareSfxKind, settings: Settings) {
  if (settings.muted || settings.quiet) return
  const vol = Math.max(0, Math.min(1, settings.effects ?? 0.8))
  if (vol <= 0.01) return
  const ctx = getCtx()
  if (!ctx) return
  const now = ctx.currentTime + 0.01
  const v = vol * 0.22

  if (kind === 'chomp') {
    // 3 warm playful munch/crunch bites ("همم - نَم - نَم") + happy yum chime
    tone(ctx, now + 0.0, 0.09, 260, 140, 'triangle', v * 1.1)
    tone(ctx, now + 0.14, 0.09, 290, 155, 'triangle', v * 1.1)
    tone(ctx, now + 0.28, 0.1, 320, 170, 'triangle', v)
    tone(ctx, now + 0.42, 0.22, 523.25, 659.25, 'sine', v * 0.8)
    return
  }

  if (kind === 'bubbles') {
    // Rising playful water bubble pops
    const pops = [
      [0.0, 340, 680],
      [0.09, 420, 820],
      [0.19, 380, 760],
      [0.29, 500, 960],
      [0.4, 580, 1120],
    ] as const
    for (const [offset, f1, f2] of pops) {
      tone(ctx, now + offset, 0.085, f1, f2, 'sine', v * 0.9)
    }
    return
  }

  if (kind === 'lullaby') {
    // Soft warm 4-note music-box lullaby
    const notes = [523.25, 440, 392, 329.63]
    notes.forEach((f, idx) => {
      tone(ctx, now + idx * 0.22, 0.32, f, f, 'sine', v * 0.65)
    })
    return
  }

  if (kind === 'giggle') {
    // Cute ascending 3-note tickle chirp
    tone(ctx, now + 0.0, 0.09, 440, 587, 'sine', v * 0.85)
    tone(ctx, now + 0.1, 0.09, 523, 698, 'sine', v * 0.9)
    tone(ctx, now + 0.2, 0.13, 659, 880, 'sine', v * 0.85)
    return
  }

  if (kind === 'place-decor') {
    // Crisp wooden thump + sparkle
    tone(ctx, now + 0.0, 0.08, 220, 120, 'triangle', v)
    tone(ctx, now + 0.07, 0.18, 587.33, 783.99, 'sine', v * 0.75)
  }
}
