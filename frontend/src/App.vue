<template>
  <div :class="['app-root', { dark: isDark }]">
    <CloudConnections />
  </div>
</template>

<script setup>
import { ref, provide, onMounted } from 'vue'
import CloudConnections from './components/CloudConnections.vue'

const isDark = ref(
  window.matchMedia('(prefers-color-scheme: dark)').matches ?? true
)

provide('isDark', isDark)
provide('toggleDark', () => { isDark.value = !isDark.value })

onMounted(() => {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
    isDark.value = e.matches
  })
})
</script>

<style scoped>
.app-root {
  min-height: 100vh;
  background: var(--bg-page);
}
</style>
