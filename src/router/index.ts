import { createRouter, createWebHistory } from 'vue-router'
import { HOME_PAGE_TITLE, ROBOTS_NOINDEX, SITE_URL } from '@/constants/home'
import { DANCE_DAY_PAGE_TITLE } from '@/constants/archive'
import { LOTTERY_PAGE_TITLE, LOTTERY_SALES_PAGE_TITLE } from '@/constants/lotteryUi'
import { EVENTS_SCHEDULE_PAGE_TITLE } from '@/constants/eventsSchedule'
import {
  LOTTERY_SELLER_QUERY_PARAM,
  LOTTERY_TICKET_QUERY_PARAM,
} from '@/constants/lotteryQueryParams'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    canonical?: string
    noindex?: boolean
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../views/HomeView.vue'),
      meta: { title: HOME_PAGE_TITLE, canonical: '/' },
    },
    {
      path: '/archived/2026/lottery',
      name: 'lottery',
      component: () => import('../views/LotteryView.vue'),
      props: { salesOpen: false },
      meta: { title: LOTTERY_PAGE_TITLE, canonical: '/archived/2026/lottery', noindex: true },
    },
    {
      path: '/archived/2026/lottery/sales',
      name: 'lottery-sales',
      component: () => import('../views/LotteryView.vue'),
      props: { salesOpen: true },
      meta: {
        title: LOTTERY_SALES_PAGE_TITLE,
        canonical: '/archived/2026/lottery/sales',
        noindex: true,
      },
    },
    {
      path: '/archived/2026/events',
      name: 'events-schedule',
      component: () => import('../views/EventsScheduleView.vue'),
      meta: {
        title: EVENTS_SCHEDULE_PAGE_TITLE,
        canonical: '/archived/2026/events',
        noindex: true,
      },
    },
    {
      path: '/archived/2026/day',
      name: 'dance-day',
      component: () => import('../views/DayView.vue'),
      meta: { title: DANCE_DAY_PAGE_TITLE, canonical: '/archived/2026/day', noindex: true },
    },
    {
      path: '/blo',
      redirect: { name: 'lottery' },
    },
    {
      path: '/programacao',
      redirect: { name: 'events-schedule' },
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
})

router.beforeEach((to) => {
  if (
    to.name === 'lottery' &&
    (LOTTERY_SELLER_QUERY_PARAM in to.query || LOTTERY_TICKET_QUERY_PARAM in to.query)
  ) {
    return { name: 'lottery-sales', query: to.query, hash: to.hash }
  }
})

router.afterEach((to, _from, failure) => {
  if (failure) return
  document.title = to.meta.title ?? HOME_PAGE_TITLE
  document
    .querySelector('link[rel="canonical"]')
    ?.setAttribute('href', SITE_URL + (to.meta.canonical ?? '/'))
  document.querySelector('meta[name="robots"]')?.remove()
  if (to.meta.noindex) {
    document.head.append(
      Object.assign(document.createElement('meta'), { name: 'robots', content: ROBOTS_NOINDEX }),
    )
  }
})

export default router
