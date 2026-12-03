<script setup>
import { computed, onMounted, ref } from 'vue'
import { get, post } from '@/services/api'

const search = ref('')
const dialog = ref(false)
const loading = ref(false)
const saving = ref(false)
const errorMessage = ref('')
const produces = ref([])

const emptyProduce = () => ({
  name: '',
  crop: '',
  quantity: '',
  variety: '',
  unit: 'kg',
  price_per_unit: '',
})
const newProduce = ref(emptyProduce())

const filteredProduces = computed(() => {
  const query = search.value.trim().toLowerCase()
  if (!query) return produces.value
  return produces.value.filter((item) =>
    [item.name, item.crop, item.variety].some((value) =>
      String(value ?? '').toLowerCase().includes(query),
    ),
  )
})

async function loadProduces() {
  loading.value = true
  try {
    const response = await get('/produces')
    if (!Array.isArray(response?.produces)) {
      throw new Error('The server returned an invalid produce response.')
    }
    produces.value = response.produces
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  try {
    await loadProduces()
  } catch (error) {
    errorMessage.value = error.message
  }
})

async function addProduce() {
  errorMessage.value = ''
  saving.value = true
  try {
    const response = await post('/produces', {
      ...newProduce.value,
      quantity: Number(newProduce.value.quantity),
      price_per_unit: Number(newProduce.value.price_per_unit),
    })
    const created = response?.data ?? response?.produce
    if (created) {
      produces.value.unshift(created)
    } else {
      await loadProduces()
    }
    newProduce.value = emptyProduce()
    dialog.value = false
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <v-container class="py-10">
    <div class="d-flex flex-wrap align-center justify-space-between ga-4 mb-6">
      <div>
        <div class="text-overline text-green-darken-2">FARMER PRODUCE MARKETPLACE</div>
        <h1 class="text-h4 font-weight-bold">Available produce</h1>
      </div>
      <v-btn color="green-darken-2" prepend-icon="mdi-plus" @click="dialog = true">
        Add produce
      </v-btn>
    </div>

    <v-alert v-if="errorMessage" type="error" variant="tonal" class="mb-5">
      {{ errorMessage }}
    </v-alert>

    <v-text-field
      v-model="search"
      label="Search produce by name, crop or variety"
      placeholder="e.g. Tomatoes, Maize, Roma"
      prepend-inner-icon="mdi-magnify"
      variant="outlined"
      clearable
      class="mb-5"
    />

    <v-progress-linear v-if="loading" indeterminate color="green-darken-2" />

    <v-row v-else-if="filteredProduces.length">
      <v-col v-for="item in filteredProduces" :key="item.id" cols="12" sm="6" lg="4">
        <v-card height="100%" rounded="xl" variant="outlined">
          <v-card-item>
            <template #prepend>
              <v-avatar color="green-lighten-5">
                <v-icon color="green-darken-2">mdi-sprout</v-icon>
              </v-avatar>
            </template>
            <v-card-title>{{ item.name }}</v-card-title>
            <v-card-subtitle>{{ item.crop }} · {{ item.variety }}</v-card-subtitle>
          </v-card-item>

          <v-divider />

          <v-card-text>
            <div class="d-flex justify-space-between py-2">
              <span class="text-medium-emphasis">Available quantity</span>
              <strong>{{ item.quantity }} {{ item.unit }}</strong>
            </div>
            <div class="d-flex justify-space-between py-2">
              <span class="text-medium-emphasis">Price per unit</span>
              <strong>{{ item.price_per_unit }} / {{ item.unit }}</strong>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-alert v-else-if="!loading" type="info" variant="tonal">
      {{ search ? 'No produce matches your search.' : 'No produce is listed yet.' }}
    </v-alert>

    <v-dialog v-model="dialog" max-width="600">
      <v-card rounded="xl">
        <v-card-title class="pa-5 text-h5 font-weight-bold">Add new produce</v-card-title>
        <v-divider />
        <v-card-text class="pa-5">
          <v-form @submit.prevent="addProduce">
            <v-text-field v-model="newProduce.name" label="Produce name" required />
            <v-text-field v-model="newProduce.crop" label="Crop" required />
            <v-row>
              <v-col cols="8">
                <v-text-field
                  v-model="newProduce.quantity"
                  label="Quantity"
                  type="number"
                  min="0"
                  required
                />
              </v-col>
              <v-col cols="4">
                <v-text-field v-model="newProduce.unit" label="Unit" required />
              </v-col>
            </v-row>
            <v-text-field v-model="newProduce.variety" label="Variety" required />
            <v-text-field
              v-model="newProduce.price_per_unit"
              label="Price per unit"
              type="number"
              min="0"
              required
            />
            <div class="d-flex justify-end ga-2 mt-4">
              <v-btn variant="text" @click="dialog = false">Cancel</v-btn>
              <v-btn color="green-darken-2" type="submit" :loading="saving">
                Save produce
              </v-btn>
            </div>
          </v-form>
        </v-card-text>
      </v-card>
    </v-dialog>
  </v-container>
</template>
