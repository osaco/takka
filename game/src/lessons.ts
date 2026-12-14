import type { Lesson } from './schema'
import { bridge } from './content/bridge'
import { library } from './content/library'
import { garden } from './content/garden'

import { expansion } from './content/expansion'

import { observatory } from './content/observatory'

import { numbers } from './content/numbers'
import { reading } from './content/reading'
import { reasoning } from './content/reasoning'

// Each grade has an independent entry. Only the previous stop in the same story is required.
const journeys = reading.flatMap((text, index) => {
  const [first, second, third] = numbers.slice(index * 3, index * 3 + 3)
  const route = [text, first, reasoning[index], second, third]
  return route.map((level, i) => ({
    ...level, prerequisite: i === 0 ? [] : [route[i-1].id],
    source: level.source.includes('ps-grade-') ? level.source : level.source + ';ps-books',
  }))
})

export const lessons: Lesson[] = [...bridge, ...library, ...garden, ...expansion, ...observatory, ...journeys]
