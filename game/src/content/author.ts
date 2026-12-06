import type { Activity, Item, Kind, Lesson, Role } from '../schema'

type Token = Omit<Item, 'id'> | string
type Example = Omit<Activity, 'id'>
const tokens = (values: Token[], prefix: string): Item[] =>
  values.map((value, index) => ({ id: `${prefix}${index + 1}`, ...(typeof value === 'string' ? { text: value } : value) }))

export const art = (name: string, count?: number): Token => count === undefined ? { art: name } : { art: name, count }

export function show(role: 'INTRODUCE' | 'MODEL', family: string, prompt: string, items: Token[], audio?: string): Example {
  return { role, family, kind: 'show', prompt, items: tokens(items, 'p'), explanation: '', hint: '', answer: [], ...(audio && { audio }) }
}

export function practice(
  role: Exclude<Role, 'INTRODUCE' | 'MODEL'>, kind: Exclude<Kind, 'show'>, family: string, prompt: string,
  items: Token[], answer: number | number[], explanation: string, hint: string,
  scene: { display?: Token[]; audio?: string; target?: number } = {},
): Example {
  const { display, ...settings } = scene
  return {
    role, kind, family, prompt, explanation, hint, items: tokens(items, 'p'),
    answer: (typeof answer === 'number' ? [answer] : answer).map(position => `p${position}`),
    ...(display && { display: tokens(display, 'v') }), ...settings,
  }
}

export function lesson(metadata: Omit<Lesson, 'activities'>, examples: Example[]): Lesson {
  return {
    ...metadata,
    activities: examples.map(example => ({ ...example, id: `${metadata.id}.${example.family}` })),
  }
}

export const source = {
  math: 'wwc-early-math',
  ar: 'mawrid;w3c-arabic;wwc-study',
  enHome: 'bc-listening;bc-home',
  enPlants: 'bc-listening;bc-plants',
  evaporation: 'usgs-evaporation',
  shadows: 'ngss-light',
  plants: 'ngss-plants',
  greeting: 'quran-4-86',
  thanks: 'quran-14-7;abudawud-4811',
  kindness: 'bukhari-2363',
}
