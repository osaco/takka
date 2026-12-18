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
  | 'rhythm-bayt'
  | 'rhythm-qamar'
  | 'rhythm-zaytun'
  | 'rhythm-fanus'
  | 'rhythm-madrasa'
  | 'rhythm-burtuqal'
  | 'rhythm-minara'
  | `story-${VoicedLessonId}`
  | `consequence-${VoicedLessonId}`

export type MusicTrack = 'theme' | 'valley' | 'none'

const VOICED_SET = new Set<string>(VOICED_STORY_LESSONS)

const sfxCache = new Map<SfxName, HTMLAudioElement>()
let musicEl: HTMLAudioElement | null = null
let activeTrack: MusicTrack = 'none'
let voiceEl: HTMLAudioElement | null = null
let voiceSerial = 0
let ducked = false
let speaking = false
const speakingListeners = new Set<(active: boolean) => void>()

function audioUrl(file: string) {
  return import.meta.env.BASE_URL + file
}

const effects = new Set<HTMLAudioElement>()
export function stopEffects() {
  for (const effect of effects) effect.pause()
  effects.clear()
}
const themeListeners = new Set<(playing: boolean) => void>()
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

function applyMusicVolume(settings: Settings) {
  if (!musicEl) return
  const base = musicLevel(settings)
  if (settings.muted || settings.quiet || base <= 0) {
    musicEl.volume = 0
    return
  }
  const factor = activeTrack === 'theme' ? 0.85 : 0.45
  musicEl.volume = Math.min(1, Math.max(0, base * factor * (ducked ? 0.22 : 1)))
}

export function setMusicDucked(isDucked: boolean, settings: Settings) {
  ducked = isDucked
  applyMusicVolume(settings)
}

export function stopMusic() {
  if (musicEl) {
    musicEl.pause()
    musicEl.currentTime = 0
    musicEl = null
  }
  notifyTheme(false)
  activeTrack = 'none'
}

export function syncMusic(track: MusicTrack, settings: Settings) {
  if (settings.muted || settings.quiet || musicLevel(settings) <= 0 || track === 'none') {
    stopMusic()
    return
  }
  if (activeTrack === track && musicEl) {
    applyMusicVolume(settings)
    if (musicEl.paused) musicEl.play().catch(() => {})
    return
  }
  stopMusic()
  const file = track === 'theme' ? 'audio/music/theme.mp3' : 'audio/music/valley-loop.mp3'
  const player = new Audio(audioUrl(file))
  player.loop = track === 'valley'
  player.onended = () => {
    if (musicEl === player && track === 'theme') {
      notifyTheme(false)
      activeTrack = 'none'
      musicEl = null
    }
  }
  musicEl = player
  activeTrack = track
  applyMusicVolume(settings)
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
  player.onended = () => {
    if (musicEl === player) {
      notifyTheme(false)
      activeTrack = 'none'
      musicEl = null
    }
  }
  musicEl = player
  activeTrack = 'theme'
  applyMusicVolume({ ...settings, quiet: false })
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
  cheerToggle = (cheerToggle + 1) % 2; const id: GirlVoiceId = cheerToggle === 0 ? 'cheer-1' : 'cheer-2'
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

export function playSfx(name: SfxName, settings: Settings) {
  if (settings.muted || settings.quiet || settings.effects <= 0) return
  let audio = sfxCache.get(name)
  if (!audio) {
    audio = new Audio(audioUrl('audio/sfx/' + name + '.mp3'))
    sfxCache.set(name, audio)
  }
  const clone = audio.cloneNode(true) as HTMLAudioElement
  clone.volume = Math.min(1, Math.max(0, settings.effects))
  effects.add(clone)
  const release = () => { effects.delete(clone) }
  clone.onended = release
  clone.onerror = release
  clone.play().catch(release)
}

export function playCrystalCount(step: number, settings: Settings) {
  const clamped = Math.min(5, Math.max(1, step)) as 1 | 2 | 3 | 4 | 5
  playSfx(`crystal-${clamped}`, settings)
}
