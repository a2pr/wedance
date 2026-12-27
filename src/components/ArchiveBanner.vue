<script setup lang="ts">
import { ARCHIVE_BANNER_LINK_LABEL, ARCHIVE_BANNER_TEXT } from '@/constants/archive'
</script>

<template>
  <div class="bg-body-tertiary border-bottom text-center small py-2 px-3">
    <span class="text-muted">{{ ARCHIVE_BANNER_TEXT }}</span>
    ·
    <router-link :to="{ name: 'home' }" class="text-decoration-underline">{{
      ARCHIVE_BANNER_LINK_LABEL
    }}</router-link>
  </div>
</template>
