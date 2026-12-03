import { createRouter, createWebHistory } from 'vue-router'

import LandingPage from '@/components/LandingPage.vue'
import Login from '@/components/Login.vue'
import HomePage from '@/components/HomePage.vue'
import SignUp from '@/components/SignUp.vue'
import ProfilePage from '@/components/ProfilePage.vue'
import FarmersPage from '@/components/FarmersPage.vue'
import ProducePage from '@/components/ProducePage.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: LandingPage
    },
    {
      path: '/login',
      component: Login  
    },
    {
      path:'/homepage',
      component: HomePage,
      meta: { requiresAuth: true }
    },
    {
      path:'/signup',
      component: SignUp
    },
    {
      path:'/profile',
      component: ProfilePage,
      meta: { requiresAuth: true }
    },
    {
      path:'/farmers',
      component: FarmersPage,
      meta: { requiresAuth: true }
    },
    {
      path: '/produce',
      component: ProducePage,
      meta: { requiresAuth: true }
    },
  
  ],
})

router.beforeEach((to) => {
  if (to.meta.requiresAuth && !localStorage.getItem('auth_token')) {
    return '/login'
  }
})

if (typeof window !== 'undefined') {
  window.addEventListener('auth:expired', () => {
    router.replace('/login')
  })
}

export default router
