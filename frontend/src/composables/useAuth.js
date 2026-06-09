import { ref } from 'vue'
import { useCart } from './useCart'

const API_URL = import.meta.env.VITE_API_URL || ''

const user = ref(null)
const token = ref(null)
const isAuthReady = ref(false)

// Check if URL indicates a logout requested from another origin/port
console.log('useAuth.js initialization start. Current URL:', window.location.href)
const urlParams = new URLSearchParams(window.location.search)
console.log('logout parameter:', urlParams.get('logout'))
if (urlParams.get('logout') === 'true') {
  console.log('Found logout=true in URL. Removing session from localStorage.')
  localStorage.removeItem('paris_ponsel_session')
  try {
    const cleanUrl = window.location.protocol + '//' + window.location.host + window.location.pathname
    window.history.replaceState({}, document.title, cleanUrl)
  } catch (e) {}
}

// Load session from localStorage on startup
const storedSession = localStorage.getItem('paris_ponsel_session')
if (storedSession) {
  try {
    const session = JSON.parse(storedSession)
    user.value = session.user
    token.value = session.access_token
  } catch (e) {
    localStorage.removeItem('paris_ponsel_session')
  }
}
isAuthReady.value = true

export function useAuth() {
  const login = async (email, password) => {
    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    const data = await res.json()
    if (!res.ok) {
      throw new Error(data.error || 'Gagal login')
    }
    user.value = data.user
    token.value = data.token
    localStorage.setItem('paris_ponsel_session', JSON.stringify({
      access_token: data.token,
      user: data.user
    }))
    return { user: data.user }
  }

  const register = async (email, password, name) => {
    const res = await fetch(`${API_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name })
    })
    const data = await res.json()
    if (!res.ok) {
      throw new Error(data.error || 'Gagal registrasi')
    }
    user.value = data.user
    token.value = data.token
    localStorage.setItem('paris_ponsel_session', JSON.stringify({
      access_token: data.token,
      user: data.user
    }))
    return { user: data.user }
  }

  const logout = async () => {
    user.value = null
    token.value = null
    localStorage.removeItem('paris_ponsel_session')
    
    // Clear cart to avoid data leak
    const { clearCart } = useCart()
    clearCart()
  }

  const loginWithGoogle = async (credential) => {
    const res = await fetch(`${API_URL}/api/auth/google-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential })
    })
    const data = await res.json()
    if (!res.ok) {
      throw new Error(data.error || 'Gagal login Google')
    }
    user.value = data.user
    token.value = data.token
    localStorage.setItem('paris_ponsel_session', JSON.stringify({
      access_token: data.token,
      user: data.user
    }))
    return { user: data.user }
  }

  const getToken = async () => {
    return token.value
  }

  return {
    user,
    isAuthReady,
    login,
    register,
    loginWithGoogle,
    logout,
    getToken
  }
}
