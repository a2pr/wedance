import crowdMobile from '@/assets/images/home/crowd-mobile.jpg?w=800;1600&format=webp&quality=75&as=srcset'
import crowdDesktop from '@/assets/images/home/crowd-desktop.jpg?w=800;1600&format=webp&quality=75&as=srcset'
import trophyPoster from '@/assets/images/home/home-trophy-poster.webp?w=400&format=webp'
import trophyClip from '@/assets/clip/home-trophy.mp4'
import teamBanner from '@/assets/images/0043_v2_d00953e0-f8d1-4856-b4c3-48d47cc5b4f4.jpg?w=400;800&format=webp&as=srcset'
import acrobatic from '@/assets/images/IMG-20261107-WA0115.jpg?w=400;800&format=webp&as=srcset'
import pinkGold from '@/assets/images/IMG_2873.jpg?w=400;800&format=webp&as=srcset'
import wideStage from '@/assets/images/20261106_124651.jpg?w=400;800&format=webp&as=srcset'
import couple from '@/assets/images/IMG_2817.jpg?w=400;800&format=webp&as=srcset'
import goldStage from '@/assets/images/0022_v2_99fdbd72-25cb-46cb-b1e8-13f3525e6903.jpg?w=400;800&format=webp&as=srcset'

export const SITE_URL = 'https://wedance.live'
export const HOME_PAGE_TITLE = 'Wedance'
export const ROBOTS_NOINDEX = 'noindex'
export const HOME_ARCHIVE_HEADING = 'Arquivo 2026'
export const HOME_ARCHIVE_LINKS = [
  { name: 'lottery', label: 'Ganhadores da rifa' },
  { name: 'lottery-sales', label: 'Vendas da rifa' },
  { name: 'events-schedule', label: 'Eventos' },
  { name: 'dance-day', label: 'Dance Day' },
] as const

export const HOME_LOGO_ALT = 'Wedance'
export const HOME_INSTAGRAM_LABEL = 'Instagram'
export const HOME_WHATSAPP_LABEL = 'WhatsApp'
export const HOME_VIDEO_BADGE = 'Vídeo'

export const HOME_HERO = {
  mobileSrcset: crowdMobile,
  desktopSrcset: crowdDesktop,
  alt: 'Equipe Wedance com os troféus do Brasil Latin Open 2026',
}

export interface HomeGalleryItem {
  srcset?: string
  video?: string
  poster?: string
  width: number
  height: number
  alt: string
  desktopOnly?: boolean
}

export const HOME_GALLERY: HomeGalleryItem[] = [
  {
    srcset: teamBanner,
    width: 4000,
    height: 2667,
    alt: 'Equipe e professores da Wedance com medalhas e a faixa We Dance Company no palco',
  },
  {
    video: trophyClip,
    poster: trophyPoster,
    width: 720,
    height: 960,
    alt: 'Dançarino da Wedance erguendo o troféu de 1º lugar',
  },
  {
    srcset: acrobatic,
    width: 1600,
    height: 988,
    alt: 'Time da Wedance em figura acrobática, com figurinos rosa e dourado',
  },
  {
    srcset: pinkGold,
    width: 4618,
    height: 3464,
    alt: 'Dançarinos da Wedance posando em grupo com figurinos rosa e dourado',
  },
  {
    srcset: wideStage,
    width: 4000,
    height: 2252,
    alt: 'Grupo da Wedance no palco do Brasil Latin Open 2026',
    desktopOnly: true,
  },
  {
    srcset: couple,
    width: 3464,
    height: 4618,
    alt: 'Casal da Wedance com figurinos verdes em pose de dança',
  },
  {
    srcset: goldStage,
    width: 4000,
    height: 2667,
    alt: 'Dançarinos da Wedance com figurinos dourados no palco',
  },
]
