/** Access only. Content readiness, adult authorization and learning progress are separate concerns. */
export type GradeKey = Readonly<{profileId: string; grade: number; edition: string}>
export type GradeRequest = GradeKey & {tier: 'foundation' | 'sample' | 'paid'}
type Access =
  | {allowed: true; status: 'free' | 'preview' | 'active' | 'cancelled' | 'grace'}
  | {allowed: false; status: 'locked' | 'expired' | 'offline' | 'unverified'}

// The provider must verify ownership and authenticity before supplying a grant.
// Never construct one from a profile, a save backup or a downloaded lesson.
type Grant = GradeKey & Readonly<{
  verifiedAt: number
  expiresAt: number
  offlineUntil: number
  cancelled: boolean
}>
type Availability = 'online' | 'offline' | 'failed'
export interface GradeProvider {
  read(key: GradeKey): {availability: Availability; grant?: Grant}
}

const sameKey = (a: GradeKey, b: GradeKey) =>
  a.profileId === b.profileId && a.grade === b.grade && a.edition === b.edition
const validKey = (key: GradeKey) =>
  Number.isInteger(key.grade) && key.grade >= 1 && key.grade <= 6 &&
  typeof key.profileId === 'string' && !!key.profileId.trim() &&
  typeof key.edition === 'string' && !!key.edition.trim()

/** All times use Unix milliseconds, with exclusive deadlines. No paid access by default. */
export function gradeAccess(request: GradeRequest, provider?: GradeProvider, now = Date.now()): Access {
  if (request.tier === 'foundation') return {allowed: true, status: 'free'}
  if (!validKey(request)) return {allowed: false, status: 'locked'}
  if (request.tier === 'sample') return {allowed: true, status: 'preview'}
  if (request.tier !== 'paid' || !provider) return {allowed: false, status: 'locked'}
  const failure = {allowed: false, status: 'unverified'} as const
  try {
    const {availability, grant} = provider.read(request)
    if (availability !== 'online' && availability !== 'offline') return failure
    if (!grant || !sameKey(grant, request)) {
      return {allowed: false, status: availability === 'offline' ? 'offline' : 'locked'}
    }
    if (![now, grant.verifiedAt, grant.expiresAt, grant.offlineUntil].every(Number.isSafeInteger)
        || grant.verifiedAt < 0 || now < grant.verifiedAt || grant.verifiedAt >= grant.expiresAt
        || typeof grant.cancelled !== 'boolean') return failure
    if (now >= grant.expiresAt) return {allowed: false, status: 'expired'}
    if (availability === 'offline') {
      return now < grant.offlineUntil
        ? {allowed: true, status: 'grace'}
        : {allowed: false, status: 'offline'}
    }
    return {allowed: true, status: grant.cancelled ? 'cancelled' : 'active'}
  } catch {
    return failure
  }
}

/** Development-only adult simulator. Durations are test fixtures, not a commercial policy. */
export function createDemoProvider(input: GradeKey, now = Date.now()) {
  if (!import.meta.env.DEV) throw new Error('محاكاة الباقات متاحة أثناء التطوير فقط.')
  if (!validKey(input)) throw new Error('بيانات الباقة غير صالحة.')
  const key = {...input}
  const day = 86_400_000
  let availability: Availability = 'online'
  let purchased: Grant | undefined
  let cached: Grant | undefined
  return {
    read(request: GradeKey) {
      return {availability, grant: sameKey(request, key) ? cached : undefined}
    },
    setAvailability(next: Availability) {
      availability = next
      if (next === 'failed') cached = undefined
    },
    clearCache() { cached = undefined },
    purchase(at = now) {
      if (availability !== 'online' || purchased) return false
      purchased = cached = {
        ...key, verifiedAt: at, expiresAt: at + 30 * day, offlineUntil: at + 3 * day, cancelled: false,
      }
      return true
    },
    cancel(at = now) {
      if (availability !== 'online' || !purchased || at < purchased.verifiedAt || at >= purchased.expiresAt) return false
      purchased = cached = {...purchased, cancelled: true}
      return true
    },
    restore(at = now) {
      if (availability !== 'online' || !purchased || at < purchased.verifiedAt || at >= purchased.expiresAt) return false
      purchased = cached = {...purchased, verifiedAt: at, offlineUntil: at + 3 * day}
      return true
    },
  } satisfies GradeProvider & Record<string, unknown>
}
