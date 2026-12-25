export interface PatternItem {
  id: string
  label: string
  color: string
  shape?: 'circle' | 'square' | 'triangle' | 'star' | 'number'
}

export interface PatternRound {
  id: string
  sequence: readonly (PatternItem | null)[]
  missingIndex: number
  answerId: string
  choices: readonly PatternItem[]
}

export function isPatternChoiceCorrect(round: PatternRound, chosenId: string): boolean {
  return round.answerId === chosenId
}

export function generateArithmeticPattern(start: number, step: number, length: number, missingIndex: number): PatternRound {
  const palette = ['#ef4444', '#f59e0b', '#3f9e3c', '#0284c7', '#8b5cf6']
  const seq: (PatternItem | null)[] = []
  let answerItem: PatternItem = { id: '', label: '', color: palette[0], shape: 'number' }

  for (let i = 0; i < length; i++) {
    const val = start + i * step
    const item: PatternItem = {
      id: `n-${val}`,
      label: val.toLocaleString('ar-EG'),
      color: palette[i % palette.length],
      shape: 'number',
    }
    if (i === missingIndex) {
      answerItem = item
      seq.push(null)
    } else {
      seq.push(item)
    }
  }

  const wrong1: PatternItem = { id: `n-${start + missingIndex * step + 1}`, label: (start + missingIndex * step + 1).toLocaleString('ar-EG'), color: '#64748b', shape: 'number' }
  const wrong2: PatternItem = { id: `n-${Math.max(1, start + missingIndex * step - step)}`, label: Math.max(1, start + missingIndex * step - step).toLocaleString('ar-EG'), color: '#ec4899', shape: 'number' }

  return {
    id: `arith-${start}-${step}-${missingIndex}`,
    sequence: seq,
    missingIndex,
    answerId: answerItem.id,
    choices: [wrong1, answerItem, wrong2],
  }
}
