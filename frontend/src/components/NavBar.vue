<script setup>
import { ref } from 'vue'
import { useAuth } from '../services/auth'
import { useRouter } from 'vue-router'

const router = useRouter()
const { logout, isAuthenticated } = useAuth()
const logoutError = ref(false)
const logoutErrorMessage = ref('')

async function handleLogout() {
  logoutErrorMessage.value = ''
  try {
    await logout()
  } catch (error) {
    logoutErrorMessage.value = error.message
    logoutError.value = true
  }
  await router.push('/')
}
</script>

<template>
    <v-app-bar class="bg-white">
        <v-app-bar-title>
            <router-link to="/">
                <v-img src="/logo.png" width="15%" height="8%"></v-img>
            </router-link>
        </v-app-bar-title>
            <v-btn to="/homepage" v-if="isAuthenticated" color="accent1" class="bg-primary ma-2">Home</v-btn>
            <v-btn to="/produce" v-if="isAuthenticated" color="accent1" class="bg-primary ma-2">Produce</v-btn>

            <v-btn icon="mdi-account" v-if="isAuthenticated" variant="tonal" color="primary">
                <v-menu activator="parent">
                    <v-list>
                    <v-list-item>
                        <v-btn color="primary" to="/profile">Profile</v-btn>
                    </v-list-item>
                    <v-list-item>
                        <v-btn color="primary" @click="handleLogout">Logout</v-btn>
                    </v-list-item>
                </v-list>
                </v-menu>
            </v-btn>

            <v-btn to="/login"  color="primary" v-else>Login</v-btn>
        
    </v-app-bar>
    <v-snackbar v-model="logoutError" color="error" timeout="4000">
        {{ logoutErrorMessage }}
    </v-snackbar>
</template>
 