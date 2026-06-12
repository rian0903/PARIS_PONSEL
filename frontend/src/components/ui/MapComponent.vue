<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import MapLibreGL from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { useTheme } from '../../composables/useTheme'

const { isDark } = useTheme()

const mapContainer = ref(null)
let mapInstance = null
let markerInstance = null

const lightStyle = 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json'
const darkStyle = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json'

const initMap = () => {
  if (!mapContainer.value) return

  mapInstance = new MapLibreGL.Map({
    container: mapContainer.value,
    style: isDark.value ? darkStyle : lightStyle,
    center: [95.3218, 5.5615], // longitude, latitude for Peunayong, Banda Aceh
    zoom: 16,
    attributionControl: {
      compact: true
    }
  })

  // Add navigation controls (zoom in, zoom out, reset bearing)
  mapInstance.addControl(new MapLibreGL.NavigationControl(), 'top-right')

  // Create Popup
  const popup = new MapLibreGL.Popup({ offset: 35, closeButton: false }).setHTML(`
    <div class="map-popup-card">
      <h4 class="map-popup-title">PARIS Cellular</h4>
      <p class="map-popup-text">Jl. T.Panglima Polem No.10 Peunayong, Banda Aceh</p>
      <span class="map-popup-hours">Buka 09.30 - 21.30</span>
    </div>
  `)

  // Add Marker (Primary Blue/Neon Cyan depending on theme)
  const markerColor = isDark.value ? '#00e5ff' : '#0052CC'
  markerInstance = new MapLibreGL.Marker({ color: markerColor })
    .setLngLat([95.3218, 5.5615])
    .setPopup(popup)
    .addTo(mapInstance)
}

// Watch theme changes to swap styles dynamically
watch(isDark, (newVal) => {
  if (mapInstance) {
    mapInstance.setStyle(newVal ? darkStyle : lightStyle)
    
    // Update marker color to match theme primary
    if (markerInstance) {
      markerInstance.remove()
      const markerColor = newVal ? '#00e5ff' : '#0052CC'
      
      const popup = new MapLibreGL.Popup({ offset: 35, closeButton: false }).setHTML(`
        <div class="map-popup-card">
          <h4 class="map-popup-title">PARIS Cellular</h4>
          <p class="map-popup-text">Jl. T.Panglima Polem No.10 Peunayong, Banda Aceh</p>
          <span class="map-popup-hours">Buka 09.30 - 21.30</span>
        </div>
      `)
      
      markerInstance = new MapLibreGL.Marker({ color: markerColor })
        .setLngLat([95.3218, 5.5615])
        .setPopup(popup)
        .addTo(mapInstance)
    }
  }
})

onMounted(() => {
  initMap()
})

onUnmounted(() => {
  if (mapInstance) {
    mapInstance.remove()
  }
})
</script>

<template>
  <div class="map-wrapper card">
    <div ref="mapContainer" class="map-container"></div>
  </div>
</template>

<style>
/* Global rules for Popup text layout */
.map-popup-card {
  font-family: 'Poppins', sans-serif;
  color: #111827;
  padding: 4px;
}
.map-popup-title {
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 2px;
  color: #0052CC;
}
.map-popup-text {
  font-size: 11px;
  color: #4b5563;
  margin-bottom: 4px;
  line-height: 1.3;
}
.map-popup-hours {
  display: inline-block;
  font-size: 10px;
  font-weight: 600;
  background-color: #f3f4f6;
  padding: 2px 6px;
  border-radius: 4px;
  color: #1f2937;
}
</style>

<style scoped>
.map-wrapper {
  width: 100%;
  height: 320px;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid var(--card-border);
  box-shadow: var(--card-shadow);
}

.map-container {
  width: 100%;
  height: 100%;
  border-radius: 16px;
}
</style>
