<template>
  <div class="auth-container">
    <div class="hero-glow"></div>
    <div class="auth-card glass-card animate-fade-in">
      <div class="auth-header">
        <h2 class="font-headline text-gradient">{{ isLogin ? 'Sign In' : 'Sign Up' }}</h2>
        <p class="auth-subtitle">{{ isLogin ? 'Masuk ke portal Paris Ponsel Anda.' : 'Daftar untuk menikmati ekosistem Paris Ponsel.' }}</p>
      </div>

      <form @submit.prevent="handleAuth" class="auth-form">
        <!-- Full Name input for Signup -->
        <div v-if="!isLogin" class="form-group">
          <label class="form-label">Nama Lengkap</label>
          <input 
            type="text" 
            v-model="name" 
            required 
            placeholder="Masukkan nama lengkap Anda" 
            class="form-input"
          />
        </div>

        <div class="form-group">
          <label class="form-label">Email</label>
          <input 
            type="email" 
            v-model="email" 
            required 
            placeholder="nama@email.com" 
            class="form-input"
          />
        </div>

        <div class="form-group">
          <label class="form-label">Kata Sandi</label>
          <input 
            type="password" 
            v-model="password" 
            required 
            placeholder="Minimal 6 karakter" 
            class="form-input"
          />
        </div>
        
        <button type="submit" class="btn-primary auth-submit" :disabled="loading">
          <span v-if="loading" class="material-symbols-outlined spin-icon">sync</span>
          {{ loading ? 'Memproses...' : (isLogin ? 'Masuk Sekarang' : 'Daftar & Masuk') }}
        </button>
      </form>

      <!-- Google Sign In Button Container -->
      <div class="google-auth-section">
        <div class="divider">
          <span>atau masuk dengan</span>
        </div>
        <div id="google-signin-btn" class="google-btn-wrapper"></div>
      </div>

      <div class="auth-footer">
        <p v-if="isLogin">
          Belum memiliki akun? 
          <a href="#" @click.prevent="isLogin = false" class="auth-toggle-link">Daftar sekarang</a>
        </p>
        <p v-else>
          Sudah memiliki akun? 
          <a href="#" @click.prevent="isLogin = true" class="auth-toggle-link">Masuk di sini</a>
        </p>
      </div>
      
      <Transition name="fade">
        <div v-if="errorMessage" class="error-msg">
          <span class="material-symbols-outlined error-icon">error</span>
          {{ errorMessage }}
        </div>
      </Transition>
      
      <Transition name="fade">
        <div v-if="successMessage" class="success-msg">
          <span class="material-symbols-outlined success-icon">check_circle</span>
          {{ successMessage }}
        </div>
      </Transition>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const route = useRoute()
const { login, register, loginWithGoogle } = useAuth()

const handleGoogleCallback = async (response) => {
  loading.value = true;
  errorMessage.value = '';
  successMessage.value = '';
  try {
    const { user } = await loginWithGoogle(response.credential);
    successMessage.value = 'Berhasil masuk dengan Google! Mengalihkan...';
    setTimeout(() => {
      if (user && user.role === 'admin') {
        const sessionStr = localStorage.getItem('paris_ponsel_session');
        let tokenParam = '';
        if (sessionStr) {
          try {
            const session = JSON.parse(sessionStr);
            if (session.access_token) {
              tokenParam = '?token=' + encodeURIComponent(session.access_token);
            }
          } catch (e) {}
        }
        window.location.href = window.location.protocol + '//' + window.location.hostname + ':3000' + tokenParam;
      } else {
        const redirectPath = route.query.redirect || '/';
        router.push(redirectPath);
      }
    }, 1000);
  } catch (error) {
    errorMessage.value = error.message || 'Gagal masuk dengan Google.';
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  // Wait for Google SDK to load
  const initGoogle = () => {
    if (window.google) {
      window.google.accounts.id.initialize({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        callback: handleGoogleCallback
      });
      window.google.accounts.id.renderButton(
        document.getElementById('google-signin-btn'),
        { theme: 'outline', size: 'large', width: '100%' }
      );
    } else {
      setTimeout(initGoogle, 100);
    }
  };
  initGoogle();
});

const isLogin = ref(true)
const name = ref('')
const email = ref('')
const password = ref('')
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const handleAuth = async () => {
    loading.value = true
    errorMessage.value = ''
    successMessage.value = ''
    
    try {
        if (isLogin.value) {
            const { user } = await login(email.value, password.value)
            successMessage.value = 'Berhasil masuk! Mengalihkan...'
            setTimeout(() => {
              if (user && user.role === 'admin') {
                const sessionStr = localStorage.getItem('paris_ponsel_session');
                let tokenParam = '';
                if (sessionStr) {
                  try {
                    const session = JSON.parse(sessionStr);
                    if (session.access_token) {
                      tokenParam = '?token=' + encodeURIComponent(session.access_token);
                    }
                  } catch (e) {}
                }
                window.location.href = window.location.protocol + '//' + window.location.hostname + ':3000' + tokenParam
              } else {
                const redirectPath = route.query.redirect || '/'
                router.push(redirectPath)
              }
            }, 1000)
        } else {
            const { user } = await register(email.value, password.value, name.value)
            successMessage.value = 'Pendaftaran berhasil! Selamat bergabung.'
            setTimeout(() => {
              if (user && user.role === 'admin') {
                const sessionStr = localStorage.getItem('paris_ponsel_session');
                let tokenParam = '';
                if (sessionStr) {
                  try {
                    const session = JSON.parse(sessionStr);
                    if (session.access_token) {
                      tokenParam = '?token=' + encodeURIComponent(session.access_token);
                    }
                  } catch (e) {}
                }
                window.location.href = window.location.protocol + '//' + window.location.hostname + ':3000' + tokenParam
              } else {
                const redirectPath = route.query.redirect || '/'
                router.push(redirectPath)
              }
            }, 1500)
        }
    } catch (error) {
        errorMessage.value = error.message || 'Terjadi kesalahan saat autentikasi.'
    } finally {
        loading.value = false
    }
}
</script>

<style scoped>
.auth-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 120px);
  padding: 6rem 2rem 4rem;
  position: relative;
}

.hero-glow {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 500px;
  height: 500px;
  background: radial-gradient(circle, rgba(0, 229, 255, 0.08) 0%, transparent 60%);
  filter: blur(60px);
  pointer-events: none;
}

.auth-card {
  width: 100%;
  max-width: 440px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
  border: 1px solid var(--glass-border);
  padding: 3rem 2.5rem;
}

.auth-header {
  text-align: center;
  margin-bottom: 2.5rem;
}

.auth-header h2 {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.auth-subtitle {
  color: var(--on-surface-variant);
  font-size: 0.85rem;
  line-height: 1.5;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.auth-submit {
  width: 100%;
  padding: 1rem;
  font-size: 0.875rem;
  margin-top: 1rem;
  justify-content: center;
}

.auth-footer {
  text-align: center;
  margin-top: 2rem;
  font-size: 0.85rem;
  color: var(--on-surface-variant);
}

.auth-toggle-link {
  color: var(--primary);
  font-weight: 700;
}
.auth-toggle-link:hover {
  text-decoration: underline;
}

.error-msg {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1.5rem;
  padding: 0.75rem 1rem;
  background: rgba(255, 180, 171, 0.1);
  color: var(--error);
  border: 1px solid rgba(255, 180, 171, 0.2);
  border-radius: 0.5rem;
  font-size: 0.8rem;
}
.error-icon {
  font-size: 1.2rem;
}

.success-msg {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1.5rem;
  padding: 0.75rem 1rem;
  background: rgba(0, 229, 255, 0.08);
  color: var(--primary);
  border: 1px solid rgba(0, 229, 255, 0.2);
  border-radius: 0.5rem;
  font-size: 0.8rem;
}
.success-icon {
  font-size: 1.2rem;
}

.spin-icon {
  animation: spin 1.2s linear infinite;
}

@keyframes spin {
  100% { transform: rotate(360deg); }
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

.google-auth-section {
  margin-top: 1.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}
.divider {
  display: flex;
  align-items: center;
  text-align: center;
  color: var(--on-surface-variant);
  font-size: 0.8rem;
  width: 100%;
  margin-bottom: 1.25rem;
}
.divider::before,
.divider::after {
  content: '';
  flex: 1;
  border-bottom: 1px solid var(--glass-border);
}
.divider:not(:empty)::before {
  margin-right: .5em;
}
.divider:not(:empty)::after {
  margin-left: .5em;
}
.google-btn-wrapper {
  width: 100%;
  display: flex;
  justify-content: center;
}
</style>
