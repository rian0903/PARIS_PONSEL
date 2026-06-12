<template>
  <div class="auth-container">
    <div class="auth-bg-decor"></div>
    <div class="auth-card card animate-fade-in">
      <div class="auth-brand">
        <span class="material-symbols-outlined" style="font-size:2rem;color:var(--primary)">phone_android</span>
        <span style="font-family:'Space Grotesk',sans-serif;font-weight:800;font-size:1.1rem;color:var(--on-surface)">PARIS<span style="color:var(--primary)">PONSEL</span></span>
      </div>
      <div class="auth-header">
        <h2 class="auth-title">{{ isLogin ? 'Masuk ke Akun' : 'Buat Akun Baru' }}</h2>
        <p class="auth-subtitle">{{ isLogin ? 'Selamat datang kembali di Paris Ponsel!' : 'Daftar & nikmati pengalaman belanja terbaik.' }}</p>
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
        <Alert v-if="errorMessage" variant="destructive" appearance="light" close @close="errorMessage = ''" style="margin-top: 1.25rem;">
          {{ errorMessage }}
        </Alert>
      </Transition>
      
      <Transition name="fade">
        <Alert v-if="successMessage" variant="success" appearance="light" style="margin-top: 1.25rem;">
          {{ successMessage }}
        </Alert>
      </Transition>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuth } from '../composables/useAuth'
import Alert from '../components/ui/Alert.vue'

const router = useRouter()
const route = useRoute()
const { login, register, loginWithGoogle } = useAuth()

const getAdminRedirectUrl = () => {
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

  const isDevServer = window.location.port === '5173' || window.location.port === '5174';
  if (isDevServer) {
    return window.location.protocol + '//' + window.location.hostname + ':3000' + tokenParam;
  }

  return '/admin/' + tokenParam;
};

const handleGoogleCallback = async (response) => {
  loading.value = true;
  errorMessage.value = '';
  successMessage.value = '';
  try {
    const { user } = await loginWithGoogle(response.credential);
    successMessage.value = 'Berhasil masuk dengan Google! Mengalihkan...';
    setTimeout(() => {
      if (user && user.role === 'admin') {
        window.location.href = getAdminRedirectUrl();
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
                window.location.href = getAdminRedirectUrl()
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
                window.location.href = getAdminRedirectUrl()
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
  min-height: calc(100vh - 140px);
  padding: 3rem 1.5rem 5rem;
  position: relative;
}

.auth-bg-decor {
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 300px;
  background: linear-gradient(135deg, var(--primary-light) 0%, transparent 100%);
  pointer-events: none;
  opacity: 0.6;
}

[data-theme="dark"] .auth-bg-decor {
  background: radial-gradient(circle at 50% 0%, rgba(0, 229, 255, 0.08) 0%, transparent 60%);
}

.auth-card {
  width: 100%;
  max-width: 440px;
  border: 1px solid var(--outline-variant);
  padding: 2.5rem 2rem;
  border-radius: 24px;
  position: relative;
  z-index: 1;
}

.auth-brand {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  justify-content: center;
  margin-bottom: 1.75rem;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid var(--outline-variant);
}

.auth-header {
  text-align: center;
  margin-bottom: 2rem;
}

.auth-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--on-surface);
  margin-bottom: 0.4rem;
}

.auth-subtitle {
  color: var(--on-surface-variant);
  font-size: 0.85rem;
  line-height: 1.5;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.auth-submit {
  width: 100%;
  height: 50px;
  font-size: 0.9rem;
  margin-top: 0.5rem;
  justify-content: center;
  border-radius: 14px;
}

.auth-footer {
  text-align: center;
  margin-top: 1.75rem;
  font-size: 0.85rem;
  color: var(--on-surface-variant);
}

.auth-toggle-link {
  color: var(--primary);
  font-weight: 700;
  cursor: pointer;
}
.auth-toggle-link:hover {
  text-decoration: underline;
}

.error-msg {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1.25rem;
  padding: 0.75rem 1rem;
  background: var(--secondary-light);
  color: var(--error);
  border: 1px solid var(--secondary);
  border-radius: 10px;
  font-size: 0.8rem;
}
.error-icon { font-size: 1.2rem; }

.success-msg {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1.25rem;
  padding: 0.75rem 1rem;
  background: #f0fdf4;
  color: #15803d;
  border: 1px solid #bbf7d0;
  border-radius: 10px;
  font-size: 0.8rem;
}
[data-theme="dark"] .success-msg {
  background: rgba(34, 197, 94, 0.1);
  color: #6ee7b7;
  border-color: rgba(34, 197, 94, 0.2);
}
.success-icon { font-size: 1.2rem; }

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
  border-bottom: 1px solid var(--outline-variant);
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
