<script setup>
import { ref } from 'vue'
import { useAuth } from '../services/auth'
import { useRouter } from 'vue-router'

const router = useRouter()
const { login } = useAuth()

const phone = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)
const errorMessage = ref('')

async function handleLogin() {
  errorMessage.value = ''
  loading.value = true
  try {
    await login({ phone: phone.value, password: password.value })
    await router.push('/homepage')
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
    <v-container align="center" class="mt-12">
        <v-row>
            <v-col>
                <v-card max-width="80%" class="bg-secondary">
                    <v-img src="/logo.png" height="100" width="200" class="mt-4"></v-img>
                    <v-card-title class="ma-5"> Login</v-card-title>
                    <v-divider></v-divider>
                    <v-form class="ma-8" @submit.prevent="handleLogin">
                        <v-alert v-if="errorMessage" type="error" variant="tonal" class="mb-4">
                            {{ errorMessage }}
                        </v-alert>
                        <v-row>
                            <v-col md="4">
                                <div class="text-right">Phone</div>
                            </v-col>
                            <v-col md="6">
                                <v-text-field v-model="phone" type="tel" autocomplete="tel" variant="outlined" required></v-text-field>
                            </v-col>
                        </v-row>
                        
                        <v-row>
                            <v-col md="4">
                                <div class="text-right"> Password</div>
                            </v-col>
                            <v-col md="6">
                                <v-text-field 
                                v-model="password"
                                :append-inner-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
                                :type="showPassword ? 'text' : 'password'"
                                autocomplete="current-password"
                                variant="outlined"
                                @click:append-inner="showPassword = !showPassword"
                                required
                            ></v-text-field>
                            </v-col>
                        </v-row>
                        <v-row>
                            <v-col>
                                <v-btn type="submit" :loading="loading">Login</v-btn>
                            </v-col>
                             </v-row>
                        <v-row>
                            <v-col>
                                <div>
                                    New user? 
                                    <router-link to="/signup">Create an account</router-link>
                                </div>
                            </v-col>
                        </v-row>
                    </v-form>
                </v-card>
            </v-col>
        </v-row>
    </v-container> 
</template>