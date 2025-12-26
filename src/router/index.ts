import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

// Home route will load the GlobeViewer component (main landing)

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      // load the main landing component (GlobeViewer)
      component: () => import('../components/GlobeViewer.vue'),
    },
    {
      path: '/about',
      name: 'about',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/AboutView.vue'),
    },
    {
      path: '/map',
      name: 'map',
      // Map viewer is a component in components/MapViewer.vue
      component: () => import('../components/MapViewer.vue'),
    },
    {
      path: '/booking/:id',
      name: 'booking',
      component: () => import('../components/BookingOverlay.vue'),
      props: true,
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: () => import('../components/Dashboard.vue'),
      meta: { requiresAuth: true, role: 'client' },
    },
    {
      path: '/connects',
      name: 'connects',
      component: () => import('../components/MyConnects.vue'),
      meta: { requiresAuth: true, role: 'client' },
    },
    {
      path: '/admin-dashboard',
      name: 'admin-dashboard',
      component: () => import('../components/AdminDashboard.vue'),
      meta: { requiresAuth: true, role: 'admin' },
    },
  ],
})

// Navigation guard to check authentication and role-based access
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  authStore.initializeAuth()

  const requiresAuth = to.meta.requiresAuth
  const requiredRole = to.meta.role

  // If route requires authentication
  if (requiresAuth) {
    if (!authStore.isLoggedIn) {
      // Redirect to home if not logged in
      next('/')
      return
    }

    // Check role-based access
    if (requiredRole && authStore.user && authStore.user.role !== requiredRole) {
      // Redirect to appropriate dashboard based on role
      if (authStore.user.role === 'admin') {
        next('/admin-dashboard')
      } else {
        next('/dashboard')
      }
      return
    }
  }

  next()
})

export default router
