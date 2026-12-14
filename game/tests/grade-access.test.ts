import {describe, expect, it} from 'vitest'
import {createDemoProvider, gradeAccess, type GradeProvider, type GradeRequest} from '../src/grade-access'
import {empty, importCopies} from '../src/store'

const day = 86_400_000
const time = Date.UTC(2026, 11, 13)
const request: GradeRequest = {profileId: 'a', grade: 2, edition: 'ps-v1', tier: 'paid'}

describe('grade access', () => {
  it.each([1, 2, 3, 4, 5, 6])('keeps foundation and samples free in grade %i', grade => {
    const broken: GradeProvider = {read() { throw new Error('unreachable') }}
    const query = {...request, grade}
    expect(gradeAccess({...query, tier: 'foundation'}, broken)).toEqual({allowed: true, status: 'free'})
    expect(gradeAccess({...query, tier: 'sample'}, broken)).toEqual({allowed: true, status: 'preview'})
    expect(gradeAccess(query)).toEqual({allowed: false, status: 'locked'})
    expect(gradeAccess(query, broken)).toEqual({allowed: false, status: 'unverified'})
    const provider = createDemoProvider(query, time)
    expect(provider.purchase()).toBe(true)
    expect(gradeAccess(query, provider, time)).toEqual({allowed: true, status: 'active'})
    expect(gradeAccess({...query, grade: grade % 6 + 1}, provider, time).allowed).toBe(false)
  })

  it('does not transfer access between profiles, backup copies, grades or editions', () => {
    const save = empty()
    const original = {...request, profileId: save.active}
    const provider = createDemoProvider(original, time)
    provider.purchase()
    const restored = importCopies(save, save)
    expect(gradeAccess({...original, profileId: restored.active}, provider, time).allowed).toBe(false)
    const stale: GradeProvider = {read: () => provider.read(original)}
    for (const diff of [{profileId: 'sibling'}, {grade: 4}, {grade: 7}, {grade: 1.5}, {edition: 'next'}]) {
      expect(gradeAccess({...original, ...diff}, stale, time).allowed).toBe(false)
    }
    expect(gradeAccess(original, provider, time).allowed).toBe(true)
  })

  it('cancels renewal without ending the current period or extending it on restore', () => {
    const provider = createDemoProvider(request, time)
    expect(provider.restore()).toBe(false)
    provider.purchase()
    expect(provider.cancel()).toBe(true)
    provider.clearCache()
    expect(gradeAccess(request, provider, time).allowed).toBe(false)
    expect(provider.restore(time + 29 * day)).toBe(true)
    const end = time + 30 * day
    expect(gradeAccess(request, provider, end - 1)).toEqual({allowed: true, status: 'cancelled'})
    expect(gradeAccess(request, provider, end)).toEqual({allowed: false, status: 'expired'})
    expect(provider.restore(end)).toBe(false)
    expect(provider.purchase(end)).toBe(false)
    provider.setAvailability('offline')
    expect(gradeAccess(request, provider, end).status).toBe('expired')
    expect(gradeAccess({...request, tier: 'foundation'}, provider, end).allowed).toBe(true)
  })

  it('requires a verified, unexpired cached grant during a network outage', () => {
    const provider = createDemoProvider(request, time)
    provider.setAvailability('offline')
    expect(provider.purchase()).toBe(false)
    expect(gradeAccess(request, provider, time)).toEqual({allowed: false, status: 'offline'})
    provider.setAvailability('online')
    provider.purchase()
    provider.setAvailability('offline')
    expect(provider.restore()).toBe(false)
    expect(gradeAccess(request, provider, time + 3 * day - 1)).toEqual({allowed: true, status: 'grace'})
    expect(gradeAccess(request, provider, time + 3 * day)).toEqual({allowed: false, status: 'offline'})
    provider.setAvailability('failed')
    expect(gradeAccess(request, provider, time)).toEqual({allowed: false, status: 'unverified'})
    provider.setAvailability('offline')
    expect(gradeAccess(request, provider, time).allowed).toBe(false)
  })

  it('rejects clock rollback before verification and malformed timestamps', () => {
    const provider = createDemoProvider(request, time)
    provider.purchase()
    for (const at of [time - 1, NaN, Infinity]) {
      expect(gradeAccess(request, provider, at)).toEqual({allowed: false, status: 'unverified'})
    }
    const invalid = createDemoProvider(request, NaN)
    invalid.purchase()
    expect(gradeAccess(request, invalid, time).allowed).toBe(false)
  })
})
