<script setup>
import { computed, onMounted, ref } from 'vue'
import { get } from '@/services/api'

const profile = ref(null)
const loading = ref(true)
const errorMessage = ref('')

const fullName = computed(() => profile.value?.name || 'FarmGet user')
const initial = computed(() => fullName.value.charAt(0).toUpperCase())

onMounted(async () => {
  try {
    const response = await get('/user')
    profile.value = response.user ?? response
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <v-container class="profile-wrap d-flex justify-center">
    <v-card class="profile-card" width="100%" max-width="480" rounded="xl" flat border>
      <div class="profile-banner" />

      <div class="d-flex justify-center avatar-row">
        <v-avatar color="primary" size="112" class="profile-avatar">
          <span class="initial">{{ initial }}</span>
        </v-avatar>
      </div>

      <v-card-text class="text-center pt-4">
        <h1 class="profile-name">{{ fullName }}</h1>
        <v-chip
          v-if="profile?.role?.name"
          class="mt-2"
          color="secondary"
          variant="flat"
          prepend-icon="mdi-sprout"
        >
          {{ profile.role.name }}
        </v-chip>
      </v-card-text>

      <v-divider />

      <v-alert v-if="errorMessage" type="error" variant="tonal" class="ma-4">
        {{ errorMessage }}
      </v-alert>
      <v-progress-linear v-else-if="loading" indeterminate color="primary" />

      <v-list v-else-if="profile" lines="two" class="py-2">
        <v-list-item>
          <template #prepend>
            <v-avatar color="surface-variant" variant="tonal" size="44">
              <v-icon icon="mdi-phone-outline" />
            </v-avatar>
          </template>
          <v-list-item-subtitle>Phone</v-list-item-subtitle>
          <v-list-item-title class="font-weight-bold">
            {{ profile.phone || 'Not provided' }}
          </v-list-item-title>
        </v-list-item>

        <v-list-item>
          <template #prepend>
            <v-avatar color="surface-variant" variant="tonal" size="44">
              <v-icon icon="mdi-map-marker-outline" />
            </v-avatar>
          </template>
          <v-list-item-subtitle>Location</v-list-item-subtitle>
          <v-list-item-title class="font-weight-bold">
            {{ profile.location || 'Not provided' }}
          </v-list-item-title>
        </v-list-item>
      </v-list>
    </v-card>
  </v-container>
</template>

<style scoped>
.profile-wrap { padding-top: 48px; padding-bottom: 48px; }
.profile-banner { height: 120px; background: #1F5C3A; border-radius: 24px 24px 0 0; }
.avatar-row { margin-top: -56px; }
.profile-avatar { border: 5px solid #fff; }
.initial { font-size: 3rem; font-weight: 800; color: #fff; line-height: 1; }
.profile-name { font-size: 1.75rem; font-weight: 800; }
</style>
