<script setup>
import { ref } from 'vue'
import { useAuth } from '../services/auth'
import { useRouter } from 'vue-router'

const router = useRouter()
const { signup } = useAuth()

const phone = ref('')
const password = ref('')
const firstname = ref('')
const lastname = ref('')
const showPassword = ref(false)
const location = ref('')
const confirmPassword = ref('')
const showConfirm = ref(false)
const loading = ref(false)
const errorMessage = ref('')

async function handleSignup() {
  errorMessage.value = ''
  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'Passwords must match.'
    return
  }

  loading.value = true
  try {
    await signup({
      name: `${firstname.value.trim()} ${lastname.value.trim()}`.trim(),
      phone: phone.value,
      location: location.value,
      password: password.value,
      password_confirmation: confirmPassword.value,
    })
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
                    <v-card-title class="ma-5"> Sign Up</v-card-title>
                    <v-divider></v-divider>
                    <v-form class="ma-8" @submit.prevent="handleSignup">
                        <v-alert v-if="errorMessage" type="error" variant="tonal" class="mb-4">
                            {{ errorMessage }}
                        </v-alert>
                        <v-row>
                            <v-col md="6">
                            <v-text-field v-model="firstname" label="First Name" variant="outlined" autocomplete="given-name" required></v-text-field>
                        </v-col>

                            
                           
                            <v-col md="6">
                                <v-text-field v-model="lastname" label="Last Name" variant="outlined" autocomplete="family-name" required></v-text-field>
                            </v-col>
                        </v-row>

                        <v-row>
                            <v-col md="6">
                                <v-text-field type="tel" v-model="phone" label="Phone Number" variant="outlined" autocomplete="tel" required></v-text-field>
                            </v-col>
                        
                            <v-col md="6">
                                <v-text-field v-model="location" label="Location" variant="outlined"></v-text-field>
                            </v-col>
                            </v-row>
                            <v-row>
                            <v-col md="6">
                                <v-text-field 
                                label="Password"
                                v-model="password"
                                :append-inner-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
                                :type="showPassword ? 'text' : 'password'"
                                autocomplete="new-password"
                                variant="outlined"
                                @click:append-inner="showPassword = !showPassword"
                                required
                            ></v-text-field>
                            </v-col>
                            <v-col md="6">
                                <v-text-field 
                                v-model="confirmPassword"
                                :append-inner-icon="showConfirm ? 'mdi-eye' : 'mdi-eye-off'"
                                :type="showConfirm ? 'text' : 'password'"
                                autocomplete="new-password"
                                variant="outlined"
                                @click:append-inner="showConfirm = !showConfirm"
                                required
                            ></v-text-field>
                            </v-col>

                            </v-row>

                        <v-row>
                            <v-col md="12">
                                <v-btn type="submit" :loading="loading" block>Sign Up</v-btn>
                            </v-col>
                            </v-row>
                            <v-row>
                            <v-col md="12">
                                <div>
                                    Already have an account? 
                                    <router-link to="/login">Login</router-link>
                                </div>
                            </v-col>
                        </v-row>
                    </v-form>
                </v-card>
            </v-col>

        </v-row>
    </v-container>
</template>