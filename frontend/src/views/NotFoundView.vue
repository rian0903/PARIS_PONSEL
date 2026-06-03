<template>
  <div class="notfound-container">
    <div class="hero-glow"></div>
    <div class="notfound-card glass-card animate-fade-in">
      <div class="error-code text-gradient font-headline">404</div>
      <div class="notfound-icon">
        <span class="material-symbols-outlined">search_off</span>
      </div>
      <h1 class="notfound-title font-headline">Halaman Tidak Ditemukan</h1>
      <p class="notfound-desc">
        Halaman yang Anda cari tidak tersedia atau telah dipindahkan ke rute lain.
      </p>
      <div class="notfound-actions">
        <router-link to="/" class="btn-primary">
          <span class="material-symbols-outlined">home</span>
          Beranda
        </router-link>

      </div>
    </div>
  </div>
</template>

<script setup></script>

<style scoped>
.notfound-container {
  min-height: calc(100vh - 120px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6rem 2rem 4rem;
  position: relative;
}

.hero-glow {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 450px;
  height: 450px;
  background: radial-gradient(circle, rgba(0, 229, 255, 0.06) 0%, transparent 60%);
  filter: blur(60px);
  pointer-events: none;
}

.notfound-card {
  text-align: center;
  max-width: 480px;
  width: 100%;
  padding: 3rem 2.5rem;
}

.error-code {
  font-size: 6rem;
  font-weight: 900;
  line-height: 1;
  margin-bottom: 0.5rem;
}

.notfound-icon {
  margin-bottom: 1.5rem;
}
.notfound-icon .material-symbols-outlined {
  font-size: 3.5rem;
  color: var(--on-surface-variant);
  opacity: 0.3;
}

.notfound-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 0.75rem;
}

.notfound-desc {
  color: var(--on-surface-variant);
  font-size: 0.85rem;
  line-height: 1.6;
  margin-bottom: 2.5rem;
}

.notfound-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
}
.notfound-actions a {
  justify-content: center;
}
</style>
