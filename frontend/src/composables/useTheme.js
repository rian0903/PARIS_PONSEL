import { ref, watch, onMounted } from 'vue'

const THEME_KEY = 'paris_ponsel_theme'
const DEFAULT_THEME = 'bright'

// Global reactive state (singleton pattern)
const currentTheme = ref(DEFAULT_THEME)
const isThemeLoaded = ref(false)

const applyTheme = (theme) => {
  document.documentElement.setAttribute('data-theme', theme)
  // Also update meta theme-color for mobile browsers
  const metaThemeColor = document.querySelector('meta[name="theme-color"]')
  if (metaThemeColor) {
    metaThemeColor.setAttribute('content', theme === 'dark' ? '#131315' : '#0052CC')
  }
}

const saveTheme = (theme) => {
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch (e) {
    // localStorage might be unavailable
  }
}

const loadSavedTheme = () => {
  try {
    return localStorage.getItem(THEME_KEY) || DEFAULT_THEME
  } catch (e) {
    return DEFAULT_THEME
  }
}

// Sync to backend admin settings
const syncThemeToBackend = async (theme) => {
  try {
    const sessionStr = localStorage.getItem('paris_ponsel_session')
    if (!sessionStr) return
    const session = JSON.parse(sessionStr)
    if (!session?.access_token) return
    
    await fetch('/api/admin/site-settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`
      },
      body: JSON.stringify({ defaultTheme: theme })
    })
  } catch (e) {
    // Non-critical — just a backend sync
  }
}

// Watch theme changes and apply
watch(currentTheme, (newTheme) => {
  applyTheme(newTheme)
  saveTheme(newTheme)
})

export function useTheme() {
  const isDark = ref(currentTheme.value === 'dark')

  // Initialize theme from localStorage on first use
  onMounted(() => {
    if (!isThemeLoaded.value) {
      const savedTheme = loadSavedTheme()
      currentTheme.value = savedTheme
      applyTheme(savedTheme)
      isThemeLoaded.value = true
    }
    isDark.value = currentTheme.value === 'dark'
  })

  // Watch global theme for updates
  watch(currentTheme, (val) => {
    isDark.value = val === 'dark'
  })

  const toggleTheme = () => {
    const newTheme = currentTheme.value === 'dark' ? 'bright' : 'dark'
    currentTheme.value = newTheme
    syncThemeToBackend(newTheme)
  }

  const setTheme = (theme) => {
    if (theme !== 'dark' && theme !== 'bright') return
    currentTheme.value = theme
  }

  return {
    currentTheme,
    isDark,
    toggleTheme,
    setTheme
  }
}

// Initialize on module load (before any component mounts)
const initTheme = () => {
  if (typeof document !== 'undefined') {
    const saved = loadSavedTheme()
    currentTheme.value = saved
    applyTheme(saved)
    isThemeLoaded.value = true
  }
}

initTheme()
