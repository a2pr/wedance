<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import wedanceLogo from '@/assets/images/wedance-logo.png'
import InstagramIcon from '@/components/icons/InstagramIcon.vue'
import WhatsAppIcon from '@/components/icons/WhatsAppIcon.vue'
import {
  HOME_ARCHIVE_HEADING,
  HOME_ARCHIVE_LINKS,
  HOME_GALLERY,
  HOME_HERO,
  HOME_INSTAGRAM_LABEL,
  HOME_LOGO_ALT,
  HOME_VIDEO_BADGE,
  HOME_WHATSAPP_LABEL,
} from '@/constants/home'
import { INSTAGRAM_URL } from '@/constants/social'
import { WHATSAPP_HOME_MESSAGE, WHATSAPP_PHONE_NUMBER, buildWhatsAppLink } from '@/constants/whatsapp'

const VIDEO_VISIBILITY_ROOT_MARGIN = '200px 0px'

const whatsappUrl = buildWhatsAppLink(WHATSAPP_PHONE_NUMBER, WHATSAPP_HOME_MESSAGE)
const videoEls = ref<HTMLVideoElement[]>([])
let videoObserver: IntersectionObserver | null = null

onMounted(() => {
  videoObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const video = entry.target as HTMLVideoElement
        if (entry.isIntersecting) video.play().catch(() => {})
        else video.pause()
      }
    },
    { rootMargin: VIDEO_VISIBILITY_ROOT_MARGIN, threshold: 0 },
  )
  for (const el of videoEls.value) videoObserver.observe(el)
})

onBeforeUnmount(() => {
  videoObserver?.disconnect()
  videoObserver = null
})
</script>

<template>
  <div class="home-view min-vh-100 d-flex flex-column">
    <section class="home-hero">
      <picture>
        <source
          media="(max-width: 575.98px)"
          :srcset="HOME_HERO.mobileSrcset"
          sizes="100vw"
          width="1600"
          height="1920"
        />
        <img
          class="home-hero__photo"
          :srcset="HOME_HERO.desktopSrcset"
          sizes="100vw"
          :alt="HOME_HERO.alt"
          width="1600"
          height="900"
          fetchpriority="high"
          loading="eager"
        />
      </picture>
      <div class="home-hero__shade"></div>
      <div class="home-hero__brand">
        <img
          class="home-hero__logo"
          :src="wedanceLogo"
          :alt="HOME_LOGO_ALT"
          width="419"
          height="152"
        />
        <div class="home-hero__cta d-flex gap-2">
          <a
            class="btn btn-success home-hero__social"
            :href="INSTAGRAM_URL"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="HOME_INSTAGRAM_LABEL"
          >
            <InstagramIcon />
          </a>
          <a
            class="btn btn-outline-light home-hero__social"
            :href="whatsappUrl"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="HOME_WHATSAPP_LABEL"
          >
            <WhatsAppIcon />
          </a>
        </div>
      </div>
    </section>

    <section class="px-3 pt-5 pb-4">
      <div class="home-wall">
        <div
          v-for="item in HOME_GALLERY"
          :key="item.alt"
          class="home-wall__tile rounded"
          :class="{ 'd-none d-sm-block': item.desktopOnly }"
        >
          <template v-if="item.video">
            <video
              ref="videoEls"
              :src="item.video"
              :poster="item.poster"
              :width="item.width"
              :height="item.height"
              :aria-label="item.alt"
              muted
              playsinline
              loop
              preload="none"
            ></video>
            <span class="home-wall__badge">{{ HOME_VIDEO_BADGE }}</span>
          </template>
          <img
            v-else
            :srcset="item.srcset"
            sizes="(max-width: 575.98px) 50vw, 380px"
            :alt="item.alt"
            :width="item.width"
            :height="item.height"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
    </section>

    <main class="text-center px-3 pb-4">
      <nav :aria-label="HOME_ARCHIVE_HEADING">
        <h2 class="h6 text-muted text-uppercase mb-3">{{ HOME_ARCHIVE_HEADING }}</h2>
        <div class="d-flex flex-wrap justify-content-center gap-2">
          <router-link
            v-for="link in HOME_ARCHIVE_LINKS"
            :key="link.name"
            :to="{ name: link.name }"
            class="btn btn-success btn-sm"
            >{{ link.label }}</router-link
          >
        </div>
      </nav>
    </main>

    <footer class="mt-auto">
      <p class="text-center text-muted small py-4 mb-0">
        Site desenvolvido por
        <a
          href="https://andrespayema.com/"
          target="_blank"
          rel="noopener noreferrer"
          class="text-muted"
        >
          Andres Payema
        </a>
      </p>
    </footer>
  </div>
</template>

<style scoped>
.home-hero {
  position: relative;
}

.home-hero__photo {
  display: block;
  width: 100%;
  height: auto;
  max-height: calc(100svh - 120px);
  object-fit: cover;
  object-position: center 35%;
}

.home-hero__shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(10, 10, 10, 0.55) 0%,
    rgba(10, 10, 10, 0) 18%,
    rgba(10, 10, 10, 0) 62%,
    rgba(10, 10, 10, 0.8) 84%,
    var(--color-brand-black) 100%
  );
}

.home-hero__brand {
  position: absolute;
  inset: auto 0 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 40px;
}

.home-hero__logo {
  width: 300px;
  height: auto;
}

.home-hero__cta {
  position: relative;
  padding-left: 40px;
  border-left: 2px solid var(--color-brand-green);
}

.home-hero__social {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  padding: 0;
  border-radius: 50%;
  font-size: 34px;
}

.home-wall {
  columns: 3;
  column-gap: 12px;
  max-width: 1140px;
  margin: 0 auto;
}

.home-wall__tile {
  position: relative;
  overflow: hidden;
  margin-bottom: 12px;
  break-inside: avoid;
  background: var(--color-brand-black-mute);
}

.home-wall__tile img,
.home-wall__tile video {
  display: block;
  width: 100%;
  height: auto;
}

.home-wall__badge {
  position: absolute;
  left: 10px;
  bottom: 10px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px 4px 6px;
  border-radius: 999px;
  background: rgba(10, 10, 10, 0.72);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
}

.home-wall__badge::before {
  content: '▶';
  display: inline-grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--color-brand-green);
  color: var(--color-brand-black);
  font-size: 11px;
}

@media (max-width: 575.98px) {
  .home-hero__shade {
    background: linear-gradient(
      180deg,
      rgba(10, 10, 10, 0.85) 0%,
      rgba(10, 10, 10, 0.35) 22%,
      rgba(10, 10, 10, 0) 32%,
      rgba(10, 10, 10, 0) 70%,
      rgba(10, 10, 10, 0.85) 88%,
      var(--color-brand-black) 100%
    );
  }

  .home-hero__brand {
    position: static;
    margin-top: -46px;
  }

  .home-hero__logo {
    position: absolute;
    top: 18px;
    left: 50%;
    width: 64vw;
    transform: translateX(-50%);
  }

  .home-hero__cta {
    padding-left: 0;
    border-left: 0;
  }

  .home-wall {
    columns: 2;
    column-gap: 6px;
  }

  .home-wall__tile {
    margin-bottom: 6px;
  }
}
</style>
