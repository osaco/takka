import type { Lesson } from './schema'
import { bridge } from './content/bridge'
import { library } from './content/library'
import { garden } from './content/garden'

export const lessons: Lesson[] = [...bridge, ...library, ...garden]
