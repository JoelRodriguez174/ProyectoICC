import { describe, it, expect, beforeEach } from 'vitest'
import { CACHE_TTL, readCache, writeCache, clearCache } from '../../src/utils/clientCache'

describe('clientCache (TTL escalonado + stale-while-revalidate)', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('devuelve isFresh=true dentro del TTL e isFresh=false al expirar conservando el dato para SWR', () => {
    const t0 = 1_700_000_000_000
    writeCache('events', [{ id: '1', title: 'Campaña' }], t0)

    const fresh = readCache('events', CACHE_TTL.events, t0 + 5 * 60 * 1000)
    expect(fresh).toEqual({ data: [{ id: '1', title: 'Campaña' }], isFresh: true })

    const stale = readCache('events', CACHE_TTL.events, t0 + 20 * 60 * 1000)
    expect(stale).toEqual({ data: [{ id: '1', title: 'Campaña' }], isFresh: false })
  })

  it('invalida correctamente la entrada con clearCache', () => {
    writeCache('ministries', [{ id: 1 }])
    expect(readCache('ministries', CACHE_TTL.ministries)?.isFresh).toBe(true)

    clearCache('ministries')
    expect(readCache('ministries', CACHE_TTL.ministries)).toBeNull()
  })
})
