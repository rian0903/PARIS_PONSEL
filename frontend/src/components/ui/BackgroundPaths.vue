<script setup>
import { computed } from 'vue'

const generatePaths = (position) => {
  return Array.from({ length: 36 }, (_, i) => {
    // Deterministic duration and delay calculation based on index to prevent visual jumping on re-renders
    const durationVal = 20 + ((i * 7 + 13) % 11)
    const delayVal = -((i * 13 + 17) % 20)
    return {
      id: i,
      d: `M-${380 - i * 5 * position} -${189 + i * 6}C-${
        380 - i * 5 * position
      } -${189 + i * 6} -${312 - i * 5 * position} ${216 - i * 6} ${
        152 - i * 5 * position
      } ${343 - i * 6}C${616 - i * 5 * position} ${470 - i * 6} ${
        684 - i * 5 * position
      } ${875 - i * 6} ${684 - i * 5 * position} ${875 - i * 6}`,
      width: 0.5 + i * 0.03,
      duration: `${durationVal}s`,
      delay: `${delayVal}s`
    }
  })
}

const paths1 = computed(() => generatePaths(1))
const paths2 = computed(() => generatePaths(-1))
</script>

<template>
  <div class="background-paths-container">
    <!-- Position 1 Paths -->
    <div class="paths-wrapper">
      <svg class="paths-svg" viewBox="0 0 696 316" fill="none" preserveAspectRatio="xMidYMid slice">
        <title>Background Paths L</title>
        <path
          v-for="path in paths1"
          :key="path.id"
          :d="path.d"
          stroke="currentColor"
          :stroke-width="path.width"
          pathLength="1"
          class="animated-path"
          :style="{
            animationDuration: path.duration,
            animationDelay: path.delay
          }"
        />
      </svg>
    </div>

    <!-- Position -1 Paths -->
    <div class="paths-wrapper">
      <svg class="paths-svg" viewBox="0 0 696 316" fill="none" preserveAspectRatio="xMidYMid slice">
        <title>Background Paths R</title>
        <path
          v-for="path in paths2"
          :key="path.id"
          :d="path.d"
          stroke="currentColor"
          :stroke-width="path.width"
          pathLength="1"
          class="animated-path"
          :style="{
            animationDuration: path.duration,
            animationDelay: path.delay
          }"
        />
      </svg>
    </div>
  </div>
</template>

<style scoped>
.background-paths-container {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  pointer-events: none;
  overflow: hidden;
  z-index: -1;
  display: flex;
  justify-content: center;
  align-items: center;
  opacity: 0.45;
}

[data-theme="dark"] .background-paths-container {
  color: rgba(255, 255, 255, 0.15);
}

[data-theme="bright"] .background-paths-container {
  color: rgba(0, 82, 204, 0.08);
}

.paths-wrapper {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.paths-svg {
  width: 100%;
  height: 100%;
  display: block;
}

.animated-path {
  animation: floatPath linear infinite;
}

@keyframes floatPath {
  0% {
    stroke-dasharray: 0.3 1;
    stroke-dashoffset: 0;
    opacity: 0.15;
  }
  50% {
    stroke-dasharray: 0.7 1;
    stroke-dashoffset: -0.5;
    opacity: 0.55;
  }
  100% {
    stroke-dasharray: 0.3 1;
    stroke-dashoffset: -1;
    opacity: 0.15;
  }
}
</style>
