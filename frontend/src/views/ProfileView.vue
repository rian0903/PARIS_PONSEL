<template>
  <div class="profile-container">
    <div class="hero-glow"></div>
    <div class="profile-card glass-card animate-fade-in">
      <div class="profile-header">
        <span class="material-symbols-outlined profile-icon text-gradient">manage_accounts</span>
        <h2 class="font-headline text-gradient">Pengaturan Profil</h2>
        <p class="profile-subtitle">Perbarui informasi nama lengkap, email, dan kata sandi Anda di sini.</p>
      </div>

      <form @submit.prevent="handleUpdateProfile" class="profile-form">
        <!-- Full Name -->
        <div class="form-group">
          <label class="form-label">Nama Lengkap</label>
          <input 
            type="text" 
            v-model="name" 
            required 
            placeholder="Masukkan nama lengkap Anda" 
            class="form-input"
          />
        </div>

        <!-- Email -->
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

        <!-- Phone Number -->
        <div class="form-group">
          <label class="form-label">Nomor WhatsApp / HP</label>
          <input 
            type="tel" 
            v-model="phone" 
            placeholder="Contoh: 081234567890" 
            class="form-input"
          />
        </div>

        <!-- Address -->
        <div class="form-group">
          <label class="form-label">Alamat Lengkap</label>
          <textarea 
            v-model="address" 
            rows="3"
            placeholder="Masukkan alamat lengkap Anda (Nama Jalan, No. Rumah, RT/RW, Kota)" 
            class="form-input"
          ></textarea>
        </div>

        <!-- Password -->
        <div class="form-group">
          <label class="form-label">Kata Sandi Baru</label>
          <input 
            type="password" 
            v-model="password" 
            placeholder="Kosongkan jika tidak ingin diubah" 
            class="form-input"
          />
        </div>
        
        <button type="submit" class="btn-primary profile-submit" :disabled="loading">
          <span v-if="loading" class="material-symbols-outlined spin-icon">sync</span>
          {{ loading ? 'Menyimpan...' : 'Simpan Perubahan' }}
        </button>
      </form>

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
import { useAuth } from '../composables/useAuth'

const { user, loginWithGoogle } = useAuth()
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const name = ref('')
const email = ref('')
const phone = ref('')
const address = ref('')
const password = ref('')

// Initialize profile details
const loadProfile = async () => {
  try {
    const sessionStr = localStorage.getItem('paris_ponsel_session')
    if (!sessionStr) return
    const session = JSON.parse(sessionStr)
    const res = await fetch('/api/auth/me', {
      headers: {
        'Authorization': 'Bearer ' + session.access_token
      }
    })
    const data = await res.json()
    if (res.ok && data.user) {
      name.value = data.user.user_metadata.full_name || ''
      email.value = data.user.email || ''
      phone.value = data.user.user_metadata.phone || ''
      address.value = data.user.user_metadata.address || ''
    }
  } catch (err) {
    console.error('Failed to load profile:', err)
  }
}

const handleUpdateProfile = async () => {
  loading.value = true
  errorMessage.value = ''
  successMessage.value = ''
  
  const tokenObj = JSON.parse(localStorage.getItem('paris_ponsel_session'))
  if (!tokenObj || !tokenObj.access_token) {
    errorMessage.value = 'Sesi telah berakhir, silakan masuk kembali.'
    loading.value = false
    return
  }

  // Basic phone validation if entered
  if (phone.value.trim() && !/^(\+62|62|0)8[1-9][0-9]{6,10}$/.test(phone.value.trim().replace(/\s/g, ''))) {
    errorMessage.value = 'Nomor WhatsApp / HP tidak valid.'
    loading.value = false
    return
  }

  const payload = {
    name: name.value.trim(),
    email: email.value.trim(),
    phone: phone.value.trim(),
    address: address.value.trim()
  }
  if (password.value) {
    if (password.value.length < 6) {
      errorMessage.value = 'Kata sandi minimal harus 6 karakter.'
      loading.value = false
      return
    }
    payload.password = password.value
  }

  try {
    const res = await fetch('/api/auth/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + tokenObj.access_token
      },
      body: JSON.stringify(payload)
    })
    const data = await res.json()
    
    if (!res.ok) {
      throw new Error(data.error || 'Gagal memperbarui profil.')
    }

    // Update global state and localStorage session
    user.value = data.user
    localStorage.setItem('paris_ponsel_session', JSON.stringify({
      access_token: data.token,
      user: data.user
    }))

    successMessage.value = 'Profil Anda berhasil diperbarui!'
    password.value = ''
  } catch (error) {
    errorMessage.value = error.message || 'Terjadi kesalahan saat menyimpan profil.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadProfile()
})
</script>

<style scoped>
.profile-container {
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

.profile-card {
  width: 100%;
  max-width: 460px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
  border: 1px solid var(--glass-border);
  padding: 3rem 2.5rem;
}

.profile-header {
  text-align: center;
  margin-bottom: 2.5rem;
}

.profile-icon {
  font-size: 3rem;
  margin-bottom: 0.5rem;
}

.profile-header h2 {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.profile-subtitle {
  color: var(--on-surface-variant);
  font-size: 0.85rem;
  line-height: 1.5;
}

.profile-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.profile-submit {
  width: 100%;
  padding: 1rem;
  font-size: 0.875rem;
  margin-top: 1rem;
  justify-content: center;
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
</style>
