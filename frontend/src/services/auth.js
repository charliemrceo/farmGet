import { computed, ref } from 'vue'
import { post } from './api'

const storedUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null')
  } catch {
    return null
  }
}

const user = ref(storedUser())
const isAuthenticated = ref(Boolean(localStorage.getItem('auth_token')))
const isAdmin = computed(() => user.value?.role?.name === 'admin')

function saveUser(userData) {
  user.value = userData
  localStorage.setItem('user', JSON.stringify(userData))
}

function clearSession() {
  localStorage.removeItem('auth_token')
  localStorage.removeItem('user')
  user.value = null
  isAuthenticated.value = false
}

if (typeof window !== 'undefined') {
  window.addEventListener('auth:expired', () => {
    user.value = null
    isAuthenticated.value = false
  })
}

export function useAuth() {
  async function login(credentials) {
    if (!credentials.phone || !credentials.password) {
      throw new Error('Phone and password are required.')
    }

    const response = await post('/login', {
      phone: credentials.phone,
      password: credentials.password,
    })

    if (!response?.token || !response?.user) {
      throw new Error('The server returned an invalid login response.')
    }

    localStorage.setItem('auth_token', response.token)
    saveUser(response.user)
    isAuthenticated.value = true
    return response.user
  }

  async function signup(data) {
    await post('/register', {
      name: data.name,
      phone: data.phone,
      password: data.password,
      password_confirmation: data.password_confirmation,
      ...(data.location ? { location: data.location } : {}),
    })

    return login({ phone: data.phone, password: data.password })
  }

  async function logout() {
    try {
      if (localStorage.getItem('auth_token')) {
        await post('/logout')
      }
    } finally {
      clearSession()
    }
  }

  return { user, isAuthenticated, isAdmin, login, signup, logout }
}
