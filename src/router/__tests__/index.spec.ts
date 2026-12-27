import { beforeAll, describe, expect, it } from 'vitest'
import router from '@/router'
import { HOME_PAGE_TITLE, ROBOTS_NOINDEX, SITE_URL } from '@/constants/home'
import { LOTTERY_SALES_PAGE_TITLE } from '@/constants/lotteryUi'

const robotsMetas = () => document.querySelectorAll('meta[name="robots"]')
const canonicalHref = () => document.querySelector('link[rel="canonical"]')?.getAttribute('href')

beforeAll(() => {
  document.head.append(Object.assign(document.createElement('link'), { rel: 'canonical' }))
})

describe('legacy lottery links', () => {
  it('sends /blo without params to the winners page', async () => {
    await router.push('/blo')
    expect(router.currentRoute.value.name).toBe('lottery')
  })

  it('sends /blo seller links to the sales page with query and hash', async () => {
    await router.push('/blo?seller=samara&ticket=2#bilhetes')
    const route = router.currentRoute.value
    expect(route.name).toBe('lottery-sales')
    expect(route.query).toEqual({ seller: 'samara', ticket: '2' })
    expect(route.hash).toBe('#bilhetes')
  })

  it('sends a ticket-only link to the sales page', async () => {
    await router.push('/blo?ticket=2')
    expect(router.currentRoute.value.name).toBe('lottery-sales')
  })

  it('forwards winners-page links that carry a seller', async () => {
    await router.push('/archived/2026/lottery?seller=samara')
    expect(router.currentRoute.value.fullPath).toBe('/archived/2026/lottery/sales?seller=samara')
  })

  it('keeps the sales page without redirecting', async () => {
    await router.push('/archived/2026/lottery/sales')
    expect(router.currentRoute.value.name).toBe('lottery-sales')
  })
})

describe('other redirects', () => {
  it('sends /programacao to the archived schedule', async () => {
    await router.push('/programacao')
    expect(router.currentRoute.value.path).toBe('/archived/2026/events')
  })

  it('sends unknown paths home', async () => {
    await router.push('/nao-existe')
    expect(router.currentRoute.value.name).toBe('home')
  })
})

describe('page meta', () => {
  it('marks archived pages noindex with their title and canonical', async () => {
    await router.push('/archived/2026/lottery/sales')
    expect(document.title).toBe(LOTTERY_SALES_PAGE_TITLE)
    expect(canonicalHref()).toBe(`${SITE_URL}/archived/2026/lottery/sales`)
    expect(robotsMetas()).toHaveLength(1)
    expect(robotsMetas()[0]?.getAttribute('content')).toBe(ROBOTS_NOINDEX)
  })

  it('keeps a single robots tag across archived pages', async () => {
    await router.push('/archived/2026/day')
    await router.push('/archived/2026/events')
    expect(robotsMetas()).toHaveLength(1)
  })

  it('removes noindex and restores home meta on /', async () => {
    await router.push('/archived/2026/day')
    await router.push('/')
    expect(robotsMetas()).toHaveLength(0)
    expect(document.title).toBe(HOME_PAGE_TITLE)
    expect(canonicalHref()).toBe(`${SITE_URL}/`)
  })
})
