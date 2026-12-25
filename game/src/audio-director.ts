import {
  chapterAmbienceProfile,
  computeBusGains,
  intensityGainScale,
  nextSoundVariation,
  VoicePool,
} from './audio-mixer'
import type { MusicIntensity, SfxPriorityTier } from './audio-mixer'
import type { Settings } from './store'

export type SfxName =
  | 'tap'
  | 'crystal-1'
  | 'crystal-2'
  | 'crystal-3'
  | 'crystal-4'
  | 'crystal-5'
  | 'correct'
  | 'try-again'
  | 'hint'
  | 'chest-open'
  | 'stage-stamp'
  | 'lesson-complete'
  | 'drag-pick'
  | 'drag-drop'
  | 'panel-reveal'
  | 'hero-hop'
  | 'unlock'
  | 'streak-up'
  | 'scale-tilt'
  | 'scale-balance'
  | 'lantern-glow'
  | 'coin-collect'
  | 'gem-sparkle'
  | 'chest-shake'
  | 'chest-burst'
  | 'reward-pop'
  | 'shop-open'
  | 'shop-buy'
  | 'shop-equip'
  | 'shop-denied'
  | 'tab-switch'
  | 'quest-claim'
  | 'achievement-fanfare'
  | 'level-up'
  | 'streak-milestone'
  | 'heart-restore'
  | 'modal-close'

export const VOICED_STORY_LESSONS = [
  // Stage 1: Crystal Bridge
  'count-to-five',
  'find-ba',
  'hear-home',
  'drying-water',
  'return-salam',
  // Stage 2: Lantern Library
  'repeat-pattern',
  'ba-through-word',
  'hear-door-window',
  'light-and-shadow',
  'show-gratitude',
  // Stage 3: Sky Garden
  'compare-groups',
  'read-ba-vowels',
  'hear-plant-words',
  'plants-need-water',
  'kind-to-animals',
  // Stage 4: Bridge Workshop
  'assemble-five',
  'read-ba-family-words',
  'measure-with-units',
  'read-ta-tha',
  'subtract-count',
  // Stage 5: Observatory
  'read-words-with-al',
  'group-ten',
  'read-place-words',
  'share-equally',
  'understand-short-note',
  // Stage 6: Olive Harvest
  'read-olive-harvest',
  'olive-tens',
  'g2-olive-patterns',
  'olive-sum',
  'olive-left',
  // Stage 7: Orange Orchard
  'read-orange-orchard',
  'orange-rows',
  'g3-orchard-patterns',
  'orange-factor',
  'orange-share',
  // Stage 8: Old Market
  'read-old-market',
  'market-divide',
  'g4-market-deduction',
  'market-rest',
  'market-perimeter',
  // Stage 9: Water Spring
  'read-water-spring',
  'spring-cycle',
  'g5-spring-routes',
  'spring-part',
  'spring-parts',
  // Stage 10: Coastal Lighthouse
  'read-coastal-lighthouse',
  'coast-unit',
  'g6-lighthouse-logic',
  'coast-ratio',
  'coast-percent',
] as const

export type VoicedLessonId = typeof VOICED_STORY_LESSONS[number]

export type GirlVoiceId =
  | 'welcome'
  | 'cheer-1'
  | 'cheer-2'
  | 'cheer-try'
  | 'cheer-chest'
  | 'coach-model'
  | 'coach-try-again'
  | 'balance-free'
  | 'balance-fix'
  | 'balance-equal'
  | 'lantern-lit'
  | 'lantern-bridge'
  | 'stage-two-welcome'
  | 'mode-olive-intro'
  | 'mode-olive-win'
  | 'mode-fraction-win'
  | 'mode-rhythm-win'
  | 'mode-riddle-win'
  | 'shop-buy'
  | 'quest-claim'
  | 'cutscene-stage-clear'
  | 'cutscene-stage-0'
  | 'cutscene-stage-1'
  | 'cutscene-stage-2'
  | 'cutscene-stage-3'
  | 'cutscene-stage-4'
  | 'cutscene-stage-5'
  | 'cutscene-stage-6'
  | 'cutscene-stage-7'
  | 'cutscene-stage-8'
  | 'cutscene-stage-9'
  | 'rhythm-bayt'
  | 'rhythm-qamar'
  | 'rhythm-zaytun'
  | 'rhythm-fanus'
  | 'rhythm-madrasa'
  | 'rhythm-burtuqal'
  | 'rhythm-minara'
  | 'mowja-welcome-home'
  | 'mowja-eat-yum'
  | 'mowja-eat-happy'
  | 'mowja-tickle-1'
  | 'mowja-tickle-2'
  | 'mowja-bath-splash'
  | 'mowja-bath-clean'
  | 'mowja-sleep-yawn'
  | 'mowja-wake-up'
  | 'mowja-decor-love'
  | 'companion-addoud-hi'
  | 'companion-addoud-win'
  | 'companion-nuqta-hi'
  | 'companion-nuqta-win'
  | 'companion-aamer-hi'
  | 'companion-aamer-win'
  | `story-${VoicedLessonId}`
  | `consequence-${VoicedLessonId}`

export type MusicTrack = 'theme' | 'valley' | 'room' | 'minigames' | 'none'

const VOICED_SET = new Set<string>(VOICED_STORY_LESSONS)
const FEEDBACK_SFX = new Set<SfxName>([
  'correct', 'try-again', 'chest-open', 'chest-burst', 'stage-stamp',
  'lesson-complete', 'unlock', 'streak-up', 'scale-balance', 'lantern-glow',
  'coin-collect', 'gem-sparkle', 'shop-buy', 'shop-denied',
  'quest-claim', 'achievement-fanfare', 'level-up', 'streak-milestone', 'heart-restore',
])
const VARIED_SFX = new Set<SfxName>([
  'tap', 'drag-pick', 'drag-drop', 'scale-tilt', 'hero-hop', 'panel-reveal',
  'tab-switch', 'reward-pop', 'modal-close', 'shop-equip', 'chest-shake',
])
const CRYSTAL_NOTES_HZ = [523.25, 587.33, 659.25, 783.99, 880.0] as const

const sfxCache = new Map<SfxName, HTMLAudioElement>()
let musicEl: HTMLAudioElement | null = null
let activeTrack: MusicTrack = 'none'
let voiceEl: HTMLAudioElement | null = null
let voiceSerial = 0
let ducked = false
let englishListening = false
let speaking = false
let volumeRampRaf: number | null = null
let currentChapter: 1 | 2 | 3 = 1
let currentIntensity: MusicIntensity = 'calm'
let lastSettings: Settings | null = null

const speakingListeners = new Set<(active: boolean) => void>()
const themeListeners = new Set<(playing: boolean) => void>()

const sfxPool = new VoicePool<HTMLAudioElement>(stolen => {
  try {
    stolen.pause()
    stolen.currentTime = 0
  } catch { /* ignore */ }
})

// ============================================================================
// Web Audio Layering & Smooth Mixing Context (offline-safe, zero network)
// ============================================================================

let sharedAudioCtx: AudioContext | null = null
let ambienceNodes: {
  gain: GainNode
  brightGain: GainNode
  oscs: OscillatorNode[]
  chapter: 1 | 2 | 3
} | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new Ctor()
    } catch {
      return null
    }
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume().catch(() => {})
  }
  return sharedAudioCtx
}

function playLayeredTone(
  startOffset: number,
  dur: number,
  freqStart: number,
  freqEnd: number,
  type: OscillatorType,
  peak: number,
) {
  const ctx = getAudioContext()
  if (!ctx || peak <= 0.0005) return
  const now = ctx.currentTime + startOffset
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freqStart, now)
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + dur)
  }
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.linearRampToValueAtTime(peak, now + Math.min(0.02, dur * 0.25))
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + dur + 0.02)
}

function teardownAmbience() {
  if (!ambienceNodes) return
  for (const osc of ambienceNodes.oscs) {
    try { osc.stop() } catch { /* ignore */ }
    try { osc.disconnect() } catch { /* ignore */ }
  }
  try { ambienceNodes.gain.disconnect() } catch { /* ignore */ }
  try { ambienceNodes.brightGain.disconnect() } catch { /* ignore */ }
  ambienceNodes = null
}

function syncAmbienceBed(settings: Settings) {
  const gains = computeBusGains(settings, {
    track: activeTrack,
    speaking: speaking || ducked,
    englishListening,
  })
  if (gains.ambient <= 0.001 || activeTrack !== 'valley') {
    if (ambienceNodes && sharedAudioCtx) {
      const t = sharedAudioCtx.currentTime
      ambienceNodes.gain.gain.setTargetAtTime(0.0001, t, 0.12)
      ambienceNodes.brightGain.gain.setTargetAtTime(0.0001, t, 0.12)
    }
    return
  }

  const ctx = getAudioContext()
  if (!ctx) return
  const profile = chapterAmbienceProfile(currentChapter)

  if (!ambienceNodes || ambienceNodes.chapter !== currentChapter) {
    teardownAmbience()
    const masterGain = ctx.createGain()
    const brightGain = ctx.createGain()
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime)
    brightGain.gain.setValueAtTime(0.0001, ctx.currentTime)
    brightGain.connect(masterGain)
    masterGain.connect(ctx.destination)

    const oscs: OscillatorNode[] = []
    for (const freq of profile.baseNotesHz) {
      const osc = ctx.createOscillator()
      const partial = ctx.createGain()
      osc.type = profile.waveform
      osc.frequency.setValueAtTime(freq, ctx.currentTime)
      partial.gain.value = 0.5 / profile.baseNotesHz.length
      osc.connect(partial)
      partial.connect(masterGain)
      osc.start()
      oscs.push(osc)
    }
    for (const freq of profile.brightNotesHz) {
      const osc = ctx.createOscillator()
      const partial = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, ctx.currentTime)
      partial.gain.value = 0.35 / profile.brightNotesHz.length
      osc.connect(partial)
      partial.connect(brightGain)
      osc.start()
      oscs.push(osc)
    }
    ambienceNodes = { gain: masterGain, brightGain, oscs, chapter: currentChapter }
  }

  const scale = intensityGainScale(currentIntensity)
  const targetBed = Math.min(0.045, gains.ambient * 0.45 * scale)
  const targetBright =
    currentIntensity === 'bright' || currentIntensity === 'celebrate'
      ? targetBed * 0.45
      : 0.0001
  ambienceNodes.gain.gain.setTargetAtTime(targetBed, ctx.currentTime, 0.25)
  ambienceNodes.brightGain.gain.setTargetAtTime(targetBright, ctx.currentTime, 0.3)
}

function audioUrl(file: string) {
  return import.meta.env.BASE_URL + file
}

export function stopEffects() {
  for (const effect of sfxPool.clear()) {
    try {
      effect.pause()
      effect.currentTime = 0
    } catch { /* ignore */ }
  }
}

export function subscribeTheme(fn: (playing: boolean) => void) {
  themeListeners.add(fn)
  return () => { themeListeners.delete(fn) }
}
function notifyTheme(active: boolean) { for (const fn of themeListeners) fn(active) }

function setSpeaking(next: boolean) {
  if (speaking === next) return
  speaking = next
  for (const listener of speakingListeners) listener(next)
}

export function subscribeSpeaking(listener: (active: boolean) => void) {
  speakingListeners.add(listener)
  listener(speaking)
  return () => {
    speakingListeners.delete(listener)
  }
}

export function musicLevel(settings: Settings) {
  return settings.music ?? 0.35
}

function rampMusicVolume(target: number, durationMs = 180) {
  if (!musicEl) return
  if (typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') {
    musicEl.volume = target
    return
  }
  if (volumeRampRaf !== null) {
    window.cancelAnimationFrame(volumeRampRaf)
    volumeRampRaf = null
  }
  const el = musicEl
  const startVol = el.volume
  if (Math.abs(target - startVol) < 0.015 || durationMs <= 0) {
    el.volume = target
    return
  }
  const startTime = performance.now()
  const tick = (now: number) => {
    if (musicEl !== el) return
    const t = Math.min(1, (now - startTime) / durationMs)
    const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
    el.volume = Math.min(1, Math.max(0, startVol + (target - startVol) * eased))
    if (t < 1) {
      volumeRampRaf = window.requestAnimationFrame(tick)
    } else {
      volumeRampRaf = null
    }
  }
  volumeRampRaf = window.requestAnimationFrame(tick)
}

function applyMusicVolume(settings: Settings, durationMs = 200) {
  lastSettings = settings
  if (musicEl) {
    const gains = computeBusGains(settings, {
      track: activeTrack,
      speaking: speaking || ducked,
      englishListening,
    })
    rampMusicVolume(gains.music, durationMs)
  }
  syncAmbienceBed(settings)
}

export function setMusicDucked(isDucked: boolean, settings: Settings) {
  ducked = isDucked
  applyMusicVolume(settings, isDucked ? 130 : 380)
}

export function setEnglishListeningMode(active: boolean, settings: Settings) {
  if (englishListening === active) return
  englishListening = active
  applyMusicVolume(settings, active ? 160 : 340)
}

export function setAdaptiveMusicState(
  chapter: 1 | 2 | 3,
  intensity: MusicIntensity,
  settings: Settings,
) {
  currentChapter = chapter
  currentIntensity = intensity
  lastSettings = settings
  syncAmbienceBed(settings)
}

export function stopMusic() {
  if (volumeRampRaf !== null && typeof window !== 'undefined') {
    window.cancelAnimationFrame(volumeRampRaf)
    volumeRampRaf = null
  }
  if (musicEl) {
    musicEl.pause()
    musicEl.currentTime = 0
    musicEl = null
  }
  teardownAmbience()
  notifyTheme(false)
  activeTrack = 'none'
}

export function syncMusic(track: MusicTrack, settings: Settings) {
  lastSettings = settings
  if (settings.muted || settings.quiet || musicLevel(settings) <= 0 || track === 'none') {
    stopMusic()
    return
  }
  if (activeTrack === track && musicEl) {
    applyMusicVolume(settings, 260)
    if (musicEl.paused) musicEl.play().catch(() => {})
    return
  }
  stopMusic()
  const file = track === 'theme'
    ? 'audio/music/theme.mp3'
    : track === 'room'
      ? 'audio/music/room-loop.mp3'
      : track === 'minigames'
        ? 'audio/music/minigames-loop.mp3'
        : 'audio/music/valley-loop.mp3'
  const player = new Audio(audioUrl(file))
  player.loop = track === 'valley' || track === 'room' || track === 'minigames'
  player.volume = 0
  player.onended = () => {
    if (musicEl === player && track === 'theme') {
      notifyTheme(false)
      activeTrack = 'none'
      musicEl = null
    }
  }
  musicEl = player
  activeTrack = track
  applyMusicVolume(settings, 320)
  player.play().catch(() => {})
}

export function toggleThemeSong(settings: Settings): boolean {
  if (activeTrack === 'theme' && musicEl && !musicEl.paused) {
    stopMusic()
    return false
  }
  if (settings.muted || settings.quiet || musicLevel(settings) <= 0) return false
  stopMusic()
  const player = new Audio(audioUrl('audio/music/theme.mp3'))
  player.onplaying = () => notifyTheme(true)
  player.onerror = () => { if (musicEl === player) stopMusic() }
  player.loop = false
  player.volume = 0
  player.onended = () => {
    if (musicEl === player) {
      notifyTheme(false)
      activeTrack = 'none'
      musicEl = null
    }
  }
  musicEl = player
  activeTrack = 'theme'
  applyMusicVolume({ ...settings, quiet: false }, 220)
  player.play().catch(() => { if (musicEl === player) stopMusic() })
  return true
}

export function isThemePlaying() {
  return activeTrack === 'theme' && Boolean(musicEl && !musicEl.paused)
}

export function stopGirlVoice(settings?: Settings) {
  voiceSerial++
  if (voiceEl) {
    voiceEl.pause()
    voiceEl = null
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try { window.speechSynthesis.cancel() } catch { /* ignore */ }
  }
  setSpeaking(false)
  if (settings) setMusicDucked(false, settings)
  else if (lastSettings) setMusicDucked(false, lastSettings)
}

export async function playGirlVoice(id: GirlVoiceId, settings: Settings) {
  stopGirlVoice(settings)
  if (settings.muted || settings.quiet || settings.voice <= 0) return
  const token = voiceSerial
  const player = new Audio(audioUrl('audio/voice/' + id + '.mp3'))
  player.volume = Math.min(1, Math.max(0, settings.voice))
  voiceEl = player
  setSpeaking(true)
  setMusicDucked(true, settings)
  try {
    await new Promise<void>((resolve) => {
      player.onended = () => resolve()
      player.onpause = () => resolve()
      player.onerror = () => resolve()
      player.play().catch(() => resolve())
    })
  } finally {
    if (voiceSerial === token) {
      voiceEl = null
      setSpeaking(false)
      setMusicDucked(false, settings)
    }
  }
}

export function speakArabicPrompt(text: string, settings: Settings): boolean {
  if (!text.trim() || settings.muted || settings.voice <= 0) return false
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false
  stopGirlVoice(settings)
  const token = voiceSerial
  try {
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = 'ar'
    utter.rate = 0.92
    utter.volume = Math.min(1, Math.max(0, settings.voice))
    const voices = window.speechSynthesis.getVoices()
    const arVoice = voices.find(v => v.lang.toLowerCase().startsWith('ar'))
    if (arVoice) utter.voice = arVoice
    setSpeaking(true)
    setMusicDucked(true, settings)
    const finish = () => {
      if (voiceSerial === token) {
        setSpeaking(false)
        setMusicDucked(false, settings)
      }
    }
    utter.onend = finish
    utter.onerror = finish
    window.speechSynthesis.speak(utter)
    return true
  } catch {
    setSpeaking(false)
    setMusicDucked(false, settings)
    return false
  }
}

let cheerToggle = 0
export function playRandomCheer(settings: Settings) {
  if (settings.muted || settings.quiet || settings.voice <= 0) return
  cheerToggle = (cheerToggle + 1) % 2
  const id: GirlVoiceId = cheerToggle === 0 ? 'cheer-1' : 'cheer-2'
  void playGirlVoice(id, settings)
}

export function hasStoryVoice(lessonId: string): boolean {
  return VOICED_SET.has(lessonId)
}

export function hasConsequenceVoice(lessonId: string): boolean {
  return VOICED_SET.has(lessonId)
}

export function storyVoiceId(lessonId: string): GirlVoiceId | null {
  return VOICED_SET.has(lessonId) ? (`story-${lessonId}` as GirlVoiceId) : null
}

export function consequenceVoiceId(lessonId: string): GirlVoiceId | null {
  return VOICED_SET.has(lessonId) ? (`consequence-${lessonId}` as GirlVoiceId) : null
}

function playSfxSweetener(name: SfxName, baseVol: number, streak = 1) {
  const v = baseVol * 0.11
  if (name === 'correct' || name === 'streak-up') {
    const notes = streak >= 3 ? [523.25, 659.25, 783.99, 1046.5] : streak >= 2 ? [523.25, 659.25, 783.99] : [523.25, 783.99]
    notes.forEach((f, idx) => playLayeredTone(idx * 0.055, 0.18, f, f * 1.01, 'sine', v))
  } else if (name === 'try-again') {
    // Soft warm marimba reassurance (never harsh)
    playLayeredTone(0.0, 0.12, 349.23, 293.66, 'triangle', v * 0.85)
  } else if (name.startsWith('crystal-')) {
    const idx = Math.max(1, Math.min(5, Number(name.slice('crystal-'.length)) || 1)) - 1
    const hz = CRYSTAL_NOTES_HZ[idx]
    playLayeredTone(0.0, 0.16, hz, hz * 1.005, 'sine', v * 0.9)
  } else if (name === 'gem-sparkle' || name === 'coin-collect') {
    playLayeredTone(0.02, 0.16, 1318.51, 1567.98, 'sine', v * 0.45)
  } else if (name === 'level-up' || name === 'achievement-fanfare') {
    playLayeredTone(0.0, 0.25, 523.25, 1046.5, 'sine', v * 0.4)
  }
}

export function playSfx(name: SfxName, settings: Settings, opts?: { streak?: number }) {
  lastSettings = settings
  const tier: SfxPriorityTier = FEEDBACK_SFX.has(name) ? 'feedback' : 'tactile'
  const gains = computeBusGains(settings, {
    track: activeTrack,
    speaking: speaking || ducked,
    englishListening,
  })
  const busVol = tier === 'feedback' ? gains.feedback : gains.tactile
  if (busVol <= 0.005) return

  let audio = sfxCache.get(name)
  if (!audio) {
    audio = new Audio(audioUrl('audio/sfx/' + name + '.mp3'))
    sfxCache.set(name, audio)
  }
  const clone = audio.cloneNode(true) as HTMLAudioElement
  const variation = VARIED_SFX.has(name)
    ? nextSoundVariation(`sfx:${name}`, false)
    : nextSoundVariation(`sfx:${name}`, true)

  clone.volume = Math.min(1, Math.max(0, busVol * variation.gainMultiplier))
  if (VARIED_SFX.has(name)) {
    try {
      clone.playbackRate = variation.playbackRate
      if ('preservesPitch' in clone) (clone as HTMLMediaElement & { preservesPitch: boolean }).preservesPitch = false
    } catch { /* ignore */ }
  }

  const slotId = sfxPool.acquire(tier, clone)
  if (slotId === null) return

  const release = () => { sfxPool.release(slotId) }
  clone.onended = release
  clone.onerror = release
  clone.play().catch(release)
  playSfxSweetener(name, busVol, opts?.streak ?? 1)
}

export function playCrystalCount(step: number, settings: Settings) {
  const clamped = Math.min(5, Math.max(1, step)) as 1 | 2 | 3 | 4 | 5
  playSfx(`crystal-${clamped}`, settings)
}

export type MowjaHouseVoiceKind = 'welcome' | 'eat' | 'tickle' | 'bath' | 'sleep' | 'wake' | 'decor'

const mowjaHouseCounters: Record<string, number> = {}
const MOWJA_HOUSE_CLIPS: Record<MowjaHouseVoiceKind, readonly GirlVoiceId[]> = {
  welcome: ['mowja-welcome-home'],
  eat: ['mowja-eat-yum', 'mowja-eat-happy'],
  tickle: ['mowja-tickle-1', 'mowja-tickle-2'],
  bath: ['mowja-bath-splash', 'mowja-bath-clean'],
  sleep: ['mowja-sleep-yawn'],
  wake: ['mowja-wake-up'],
  decor: ['mowja-decor-love'],
}

/**
 * Deterministic, anti-overlap living Arabic voice clips for Mowja in her 4-room house.
 * Respects muted/quiet settings and automatically ducks background music.
 */
export function playMowjaHouseVoice(kind: MowjaHouseVoiceKind, settings: Settings): void {
  if (settings.muted || settings.quiet) return
  const clips = MOWJA_HOUSE_CLIPS[kind]
  const idx = (mowjaHouseCounters[kind] ?? 0) % clips.length
  mowjaHouseCounters[kind] = idx + 1
  stopGirlVoice(settings)
  void playGirlVoice(clips[idx], settings)
}

/** Returns the dedicated Arabic cutscene celebration clip for stages 0..9, with fallback. */
export function stageCutsceneVoiceId(stageIndex: number): GirlVoiceId {
  if (stageIndex >= 0 && stageIndex <= 9) {
    return `cutscene-stage-${stageIndex}` as GirlVoiceId
  }
  return 'cutscene-stage-clear'
}

/** Plays a character-specific greeting or win cheer for Addoud, Nuqta, or Aamer. */
export function playCompanionVoice(
  hero: 'addoud' | 'nuqta' | 'aamer',
  kind: 'hi' | 'win',
  settings: Settings,
): void {
  if (settings.muted || settings.quiet) return
  stopGirlVoice(settings)
  void playGirlVoice(`companion-${hero}-${kind}` as GirlVoiceId, settings)
}
