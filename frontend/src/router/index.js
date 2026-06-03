import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import AuthView from '../views/AuthView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView
    },
    {
      path: '/login',
      name: 'login',
      component: AuthView
    },
    {
      path: '/cart',
      name: 'cart',
      component: () => import('../views/CartView.vue')
    },
    {
      path: '/checkout',
      name: 'checkout',
      component: () => import('../views/CheckoutView.vue')
    },
    {
      path: '/payment-status',
      name: 'payment-status',
      component: () => import('../views/PaymentStatusView.vue')
    },
    {
      path: '/my-orders',
      name: 'my-orders',
      component: () => import('../views/MyOrdersView.vue')
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('../views/ProfileView.vue')
    },
    {
      path: '/admin',
      name: 'admin',
      beforeEnter: (to, from, next) => {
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
        // Redirect dynamically:
        // If running under the Vite Dev Server (usually port 5173 or 5174), redirect to separate backend port :3000
        // Otherwise (Docker local port 5180 or Production empty/80/443), redirect to relative path /admin/
        const isDevServer = window.location.port === '5173' || window.location.port === '5174';
        if (isDevServer) {
          window.location.href = window.location.protocol + '//' + window.location.hostname + ':3000' + tokenParam;
        } else {
          window.location.href = '/admin/' + tokenParam;
        }
      }
    },
    // ✅ Catch-all 404
    {
      path: '/privacy-policy',
      name: 'privacy-policy',
      component: () => import('../views/PrivacyPolicyView.vue')
    },
    {
      path: '/terms-of-service',
      name: 'terms-of-service',
      component: () => import('../views/TermsOfServiceView.vue')
    },
    {
      path: '/shipping-info',
      name: 'shipping-info',
      component: () => import('../views/ShippingInfoView.vue')
    },
    {
      path: '/contact-us',
      name: 'contact-us',
      component: () => import('../views/ContactUsView.vue')
    },
    // ✅ Catch-all 404
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('../views/NotFoundView.vue')
    }
  ],
  linkActiveClass: 'active',
  scrollBehavior: () => ({ top: 0 })
})

export default router
