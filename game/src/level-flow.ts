export type PacingBeatKey = 'orient' | 'explore' | 'combine' | 'peak' | 'finale'

export type StopPacingBeat = {
  key: PacingBeatKey
  label: string
  guidance: string
}

const FIVE_BEAT_CURVE: readonly StopPacingBeat[] = [
  { key: 'orient', label: 'مدخل هادئ', guidance: 'تعرّف مريح وبداية آمنة' },
  { key: 'explore', label: 'خطوة استكشاف', guidance: 'تطبيق بسيط للفكرة' },
  { key: 'combine', label: 'ربط وتجربة', guidance: 'دمج المهارة في سياق حيّ' },
  { key: 'peak', label: 'ذروة التحدّي', guidance: 'تحدّي المرحلة الأساسي' },
  { key: 'finale', label: 'بوابة الختم', guidance: 'مهمّة الختام وإضاءة المعلم' },
]

export function stopPacingBeat(index: number): StopPacingBeat {
  const clamped = Math.max(0, Math.min(FIVE_BEAT_CURVE.length - 1, Math.floor(index)))
  return FIVE_BEAT_CURVE[clamped]
}

export function trailLitPercent(completedCount: number, totalStops = 5): number {
  if (totalStops <= 1) return completedCount > 0 ? 100 : 0
  const clamped = Math.max(0, Math.min(totalStops, completedCount))
  if (clamped === 0) return 8
  return Math.round((clamped / totalStops) * 100)
}
