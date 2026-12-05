<script setup>
import { computed, onMounted, ref } from 'vue'
import { get, post } from '@/services/api'

const search = ref('')
const dialog = ref(false)
const loading = ref(false)
const saving = ref(false)
const errorMessage = ref('')
const produces = ref([])
const expandedProduces = ref(new Set())

const emptyProduce = () => ({
  name: '',
  crop: '',
  quantity: '',
  variety: '',
  unit: 'kg',
  price_per_unit: '',
})
const newProduce = ref(emptyProduce())

const isProduceExpanded = (id) => expandedProduces.value.has(id)

function toggleProduce(id) {
  const expanded = new Set(expandedProduces.value)
  if (expanded.has(id)) {
    expanded.delete(id)
  } else {
    expanded.add(id)
  }
  expandedProduces.value = expanded
}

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
        <v-card
          height="100%"
          rounded="xl"
          variant="outlined"
          class="produce-card"
          @click="toggleProduce(item.id)"
        >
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
              <strong class="produce-value">{{ item.quantity }} {{ item.unit }}</strong>
            </div>
            <div class="d-flex justify-space-between py-2">
              <span class="text-medium-emphasis">Price per unit</span>
              <strong class="produce-value">{{ item.price_per_unit }} / {{ item.unit }}</strong>
            </div>
          </v-card-text>

          <v-expand-transition>
            <v-card-text v-if="isProduceExpanded(item.id)" class="produce-details">
              <v-divider class="mb-4" />
              <h3 class="text-h6 font-weight-bold mb-3">Produce details</h3>
              <div class="detail-row">
                <span>Produce name</span>
                <strong>{{ item.name || 'Not provided' }}</strong>
              </div>
              <div class="detail-row">
                <span>Crop</span>
                <strong>{{ item.crop || 'Not provided' }}</strong>
              </div>
              <div class="detail-row">
                <span>Variety</span>
                <strong>{{ item.variety || 'Not provided' }}</strong>
              </div>
              <div class="detail-row">
                <span>Quantity available</span>
                <strong>{{ item.quantity }} {{ item.unit }}</strong>
              </div>
              <div class="detail-row">
                <span>Price per unit</span>
                <strong>{{ item.price_per_unit }} / {{ item.unit }}</strong>
              </div>
              <div v-if="item.id != null" class="detail-row">
                <span>Produce ID</span>
                <strong>{{ item.id }}</strong>
              </div>
              <div v-if="item.farmer?.name || item.farmer_name" class="detail-row">
                <span>Farmer</span>
                <strong>{{ item.farmer?.name || item.farmer_name }}</strong>
              </div>
            </v-card-text>
          </v-expand-transition>

          <v-card-actions class="px-4 pb-4">
            <v-btn
              block
              color="green-darken-2"
              variant="tonal"
              :append-icon="isProduceExpanded(item.id) ? 'mdi-chevron-up' : 'mdi-chevron-down'"
              :aria-expanded="isProduceExpanded(item.id)"
              @click.stop="toggleProduce(item.id)"
            >
              {{ isProduceExpanded(item.id) ? 'Hide details' : 'View details' }}
            </v-btn>
          </v-card-actions>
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

<style scoped>
.produce-card {
  cursor: pointer;
  transition: box-shadow 0.2s ease, transform 0.2s ease;
}

.produce-card:hover {
  box-shadow: 0 8px 24px rgba(27, 94, 32, 0.16);
  transform: translateY(-2px);
}

.produce-value,
.detail-row strong {
  color: #174b24;
  font-weight: 800;
}

.produce-details {
  background: #f1f8f1;
  border-top: 1px solid #d5e8d5;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 10px 0;
  border-bottom: 1px solid #d5e8d5;
}

.detail-row:last-child {
  border-bottom: 0;
}

.detail-row span {
  font-weight: 600;
}

.detail-row strong {
  text-align: right;
}
</style>
