<script setup>
import { computed } from 'vue'

const props = defineProps({
  variant: {
    type: String,
    default: 'secondary' // primary, secondary, destructive, success, info, warning, mono
  },
  appearance: {
    type: String,
    default: 'solid' // solid, outline, light
  },
  size: {
    type: String,
    default: 'md' // sm, md, lg
  },
  close: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close'])

const alertClasses = computed(() => {
  return [
    'alert-box',
    `variant-${props.variant}`,
    `appearance-${props.appearance}`,
    `size-${props.size}`
  ]
})

const defaultIcon = computed(() => {
  switch (props.variant) {
    case 'success': return 'check_circle'
    case 'destructive': return 'error'
    case 'warning': return 'warning'
    case 'info': return 'info'
    case 'primary': return 'info'
    default: return 'notifications'
  }
})
</script>

<template>
  <div :class="alertClasses" role="alert">
    <!-- Alert Icon -->
    <div class="alert-icon-wrapper">
      <slot name="icon">
        <span class="material-symbols-outlined alert-symbol">{{ defaultIcon }}</span>
      </slot>
    </div>

    <!-- Alert Content -->
    <div class="alert-content">
      <slot></slot>
    </div>

    <!-- Close Button -->
    <button v-if="close" class="alert-close-btn" @click="emit('close')" aria-label="Close">
      <span class="material-symbols-outlined close-icon">close</span>
    </button>
  </div>
</template>

<style scoped>
.alert-box {
  display: flex;
  align-items: flex-start;
  width: 100%;
  border-radius: 12px;
  transition: var(--transition-smooth);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.alert-icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.alert-content {
  flex-grow: 1;
  font-family: 'Poppins', sans-serif;
  line-height: 1.5;
  text-align: left;
}

.alert-close-btn {
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2px;
  border-radius: 6px;
  opacity: 0.6;
  transition: opacity 0.2s ease, background-color 0.2s ease;
  flex-shrink: 0;
}

.alert-close-btn:hover {
  opacity: 1;
  background-color: rgba(0, 0, 0, 0.05);
}

[data-theme="dark"] .alert-close-btn:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

/* Size Variants */
.size-sm {
  padding: 8px 12px;
  gap: 8px;
  font-size: 0.75rem;
}
.size-sm .alert-symbol { font-size: 16px; }
.size-sm .close-icon { font-size: 14px; }

.size-md {
  padding: 12px 16px;
  gap: 10px;
  font-size: 0.85rem;
}
.size-md .alert-symbol { font-size: 20px; }
.size-md .close-icon { font-size: 18px; }

.size-lg {
  padding: 16px 20px;
  gap: 12px;
  font-size: 0.95rem;
}
.size-lg .alert-symbol { font-size: 24px; }
.size-lg .close-icon { font-size: 20px; }

/* Colors Mapped to Vue Theme Custom Variables */

/* --- Solid Appearance --- */
.appearance-solid.variant-primary {
  background-color: var(--primary);
  color: var(--on-primary);
}
.appearance-solid.variant-secondary {
  background-color: var(--surface-container-high);
  color: var(--on-surface);
}
.appearance-solid.variant-destructive {
  background-color: var(--error);
  color: #ffffff;
}
.appearance-solid.variant-success {
  background-color: var(--success);
  color: #ffffff;
}
.appearance-solid.variant-info {
  background-color: #7c3aed;
  color: #ffffff;
}
.appearance-solid.variant-warning {
  background-color: var(--warning);
  color: #ffffff;
}
.appearance-solid.variant-mono {
  background-color: #111827;
  color: #ffffff;
}
[data-theme="dark"] .appearance-solid.variant-mono {
  background-color: #f3f4f6;
  color: #111827;
}

/* --- Outline Appearance --- */
.appearance-outline {
  background-color: var(--surface);
  border: 1px solid var(--outline-variant);
}
.appearance-outline.variant-primary { color: var(--primary); border-color: var(--primary); }
.appearance-outline.variant-secondary { color: var(--on-surface-variant); }
.appearance-outline.variant-destructive { color: var(--error); border-color: var(--error); }
.appearance-outline.variant-success { color: var(--success); border-color: var(--success); }
.appearance-outline.variant-info { color: #7c3aed; border-color: #7c3aed; }
.appearance-outline.variant-warning { color: var(--warning); border-color: var(--warning); }
.appearance-outline.variant-mono { color: var(--on-surface); border-color: var(--outline); }

/* --- Light Appearance --- */
.appearance-light.variant-secondary {
  background-color: var(--surface-container);
  border: 1px solid var(--outline-variant);
  color: var(--on-surface);
}

.appearance-light.variant-primary {
  background-color: var(--primary-light);
  border: 1px solid rgba(0, 82, 204, 0.15);
  color: var(--on-surface);
}
[data-theme="dark"] .appearance-light.variant-primary {
  border-color: rgba(0, 229, 255, 0.2);
  color: var(--on-surface);
}
.appearance-light.variant-primary .alert-symbol { color: var(--primary); }

.appearance-light.variant-destructive {
  background-color: rgba(244, 67, 54, 0.08);
  border: 1px solid rgba(244, 67, 54, 0.2);
  color: var(--on-surface);
}
[data-theme="dark"] .appearance-light.variant-destructive {
  background-color: rgba(255, 180, 171, 0.08);
  border-color: rgba(255, 180, 171, 0.2);
}
.appearance-light.variant-destructive .alert-symbol { color: var(--error); }

.appearance-light.variant-success {
  background-color: rgba(34, 197, 94, 0.08);
  border: 1px solid rgba(34, 197, 94, 0.2);
  color: var(--on-surface);
}
[data-theme="dark"] .appearance-light.variant-success {
  background-color: rgba(110, 231, 183, 0.08);
  border-color: rgba(110, 231, 183, 0.2);
}
.appearance-light.variant-success .alert-symbol { color: var(--success); }

.appearance-light.variant-info {
  background-color: rgba(124, 58, 237, 0.08);
  border: 1px solid rgba(124, 58, 237, 0.2);
  color: var(--on-surface);
}
.appearance-light.variant-info .alert-symbol { color: #7c3aed; }

.appearance-light.variant-warning {
  background-color: rgba(245, 158, 11, 0.08);
  border: 1px solid rgba(245, 158, 11, 0.2);
  color: var(--on-surface);
}
[data-theme="dark"] .appearance-light.variant-warning {
  background-color: rgba(252, 211, 77, 0.08);
  border-color: rgba(252, 211, 77, 0.2);
}
.appearance-light.variant-warning .alert-symbol { color: var(--warning); }
</style>
