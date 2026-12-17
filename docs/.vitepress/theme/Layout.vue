<script setup lang="ts">
import { nextTick, onMounted, watch } from 'vue'
import { useRoute } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import ThemeSwitcher from './components/ThemeSwitcher.vue'

const { Layout } = DefaultTheme
const route = useRoute()

function tagFeaturesSection() {
  nextTick(() => {
    const features = document.querySelector('.VPHome .VPFeatures')
    if (features && !features.id) features.id = 'features'
  })
}

onMounted(tagFeaturesSection)
watch(() => route.path, tagFeaturesSection)
</script>

<template>
  <Layout>
    <template #nav-bar-content-after>
      <ThemeSwitcher />
    </template>
    <template #nav-screen-content-after>
      <ThemeSwitcher />
    </template>
  </Layout>
</template>
