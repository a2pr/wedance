<script setup lang="ts">
import wedanceLogo from '@/assets/images/wedance-logo.png'
import { HOME_ARCHIVE_HEADING, HOME_ARCHIVE_LINKS } from '@/constants/home'
</script>

<template>
  <div class="home-view min-vh-100 d-flex flex-column">
    <main
      class="flex-grow-1 d-flex flex-column justify-content-center align-items-center text-center px-3"
    >
      <img
        class="img-fluid home-view__logo"
        :src="wedanceLogo"
        alt="Wedance"
        width="419"
        height="152"
      />
      <nav class="mt-5" :aria-label="HOME_ARCHIVE_HEADING">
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
.home-view {
  height: 100svh;
}

.home-view__logo {
  width: min(80vw, 380px);
}
</style>
