
<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { get, post } from '@/services/api'

const farmers = ref([])
const loading = ref(false)
const expandedFarmers = ref(new Set())

/* ---------- Crop look-and-feel ---------- */
const cropStyles = {
  potatoes: { icon: 'mdi-sprout', color: '#9A6B3F' },
  maize: { icon: 'mdi-corn', color: '#C9931A' },
  carrots: { icon: 'mdi-carrot', color: '#D9631E' },
  tomatoes: { icon: 'mdi-fruit-cherries', color: '#B83A2E' },
  cabbages: { icon: 'mdi-leaf', color: '#3F8A4F' },
}
const styleFor = (crop) =>
  cropStyles[crop.trim().toLowerCase()] ?? { icon: 'mdi-sprout-outline', color: '#4C7A3C' }

/* ---------- Search ---------- */
const cropQuery = ref('')
const areaQuery = ref('')

const results = computed(() => {
  const crop = cropQuery.value.trim().toLowerCase()
  const area = areaQuery.value.trim().toLowerCase()

  return farmers.value
    .filter((f) => !crop || f.crop.toLowerCase().includes(crop) || f.variety.toLowerCase().includes(crop))
    .filter((f) => !area || f.location.toLowerCase().includes(area))
})

const isFarmerExpanded = (id) => expandedFarmers.value.has(id)

const toggleFarmer = (id) => {
  const expanded = new Set(expandedFarmers.value)
  if (expanded.has(id)) {
    expanded.delete(id)
  } else {
    expanded.add(id)
  }
  expandedFarmers.value = expanded
}

/* ---------- Add a farmer ---------- */
const dialog = ref(false)
const formRef = ref(null)
const saving = ref(false)
const units = ['kg', 'bags', 'tonnes', 'crates']
const emptyForm = () => ({
  name: '', location: '', variety: '', quantity: null, unit: 'kg', phone: '',
})
const form = reactive(emptyForm())

const required = (v) => (v !== null && v !== '' && v !== undefined) || 'This field is required'
const positive = (v) => Number(v) > 0 || 'Enter a quantity greater than 0'
const phoneRule = (v) => /^\d{1,10}$/.test(v || '') || 'Enter a phone number with up to 10 digits'

const submit = async () => {
  const { valid } = await formRef.value.validate()
  if (!valid) return
  saving.value = true
  try {
    const response = await post('/farmers', {
      name: form.name,
      variety: form.variety,
      unit: form.unit,
      phone: form.phone,
      location: form.location,
      quantity: Number(form.quantity),
    })
    if (response?.farmer) {
      farmers.value.unshift(normalizeFarmer(response.farmer))
    } else {
      const refreshed = await get('/farmers')
      if (!Array.isArray(refreshed?.farmers)) {
        throw new Error('The server returned an invalid farmers response.')
      }
      farmers.value = refreshed.farmers.map(normalizeFarmer)
    }
    notify(`${form.name} is now listed as a farmer.`, 'success')
    Object.assign(form, emptyForm())
    formRef.value.resetValidation()
    dialog.value = false
  } catch (error) {
    notify(error.message, 'error')
  } finally {
    saving.value = false
  }
}

/* ---------- Snackbar ---------- */
const snack = reactive({ show: false, text: '', color: 'success' })
const notify = (text, color = 'success') => Object.assign(snack, { show: true, text, color })

const normalizeFarmer = (farmer) => ({
  ...farmer,
  crop: farmer.variety || 'Produce',
  variety: farmer.variety || 'Not specified',
  location: farmer.location || 'Location not provided',
  quantity: Number(farmer.quantity ?? 0),
  unit: farmer.unit || '',
})

const loadFarmers = async () => {
  loading.value = true
  try {
    const response = await get('/farmers')
    if (!Array.isArray(response?.farmers)) {
      throw new Error('The server returned an invalid farmers response.')
    }
    farmers.value = response.farmers.map(normalizeFarmer)
  } catch (error) {
    notify(error.message, 'error')
  } finally {
    loading.value = false
  }
}

onMounted(loadFarmers)

const initials = (name) => name.split(' ').map((p) => p[0]).slice(0, 2).join('')
</script>

<template>
  <v-app>
    <v-app-bar flat color="transparent" class="px-md-6 position-absolute">
      <v-icon icon="mdi-barley" size="28" color="#F2C14E" class="mr-2" />
      <span class="brand">Shamba Connect</span>
      <v-spacer />
      <v-btn
        color="#F2C14E"
        variant="flat"
        prepend-icon="mdi-account-plus"
        class="text-none font-weight-bold"
        @click="dialog = true"
      >
        Add me as a farmer
      </v-btn>
    </v-app-bar>

    <v-main>
      <!-- Hero with the search -->
      <section class="hero">
        <v-container class="hero-inner">
          <h1 class="hero-title">Find the farmer who grows it,<br />close to where you are.</h1>
          <p class="hero-sub">Search a crop, see who has it in stock, and call them directly.</p>

          <v-sheet class="search-bar pa-3" rounded="lg" elevation="6">
            <v-row dense align="center">
              <v-col cols="12" md="6">
                <v-text-field
                  v-model="cropQuery"
                  label="Crop or variety"
                  placeholder="e.g. maize, Shangi"
                  prepend-inner-icon="mdi-magnify"
                  variant="solo-filled"
                  flat
                  hide-details
                  clearable
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-text-field
                  v-model="areaQuery"
                  label="Area"
                  placeholder="e.g. Nyahururu"
                  prepend-inner-icon="mdi-map-marker-outline"
                  variant="solo-filled"
                  flat
                  hide-details
                  clearable
                />
              </v-col>
            </v-row>
          </v-sheet>
        </v-container>
      </section>

      <!-- Results -->
      <v-container class="py-10">
        <div class="d-flex align-center flex-wrap mb-6" style="gap: 8px">
          <h2 class="section-title">
            {{ cropQuery || areaQuery ? 'Farmers matching your search' : 'Farmers on the market' }}
          </h2>
          <v-chip size="small" variant="tonal" color="#1F5D3A">{{ results.length }}</v-chip>
          <v-spacer />
        </div>

        <v-progress-linear v-if="loading" indeterminate color="#1F5D3A" class="mb-5" />
        <v-row v-else-if="results.length">
          <v-col v-for="f in results" :key="f.id" cols="12" sm="6" lg="4">
            <v-card
              class="farmer-card"
              rounded="lg"
              variant="outlined"
              @click="toggleFarmer(f.id)"
            >
              <div class="crop-band" :style="{ background: styleFor(f.crop).color }">
                <v-icon :icon="styleFor(f.crop).icon" size="22" color="white" />
                <span class="ml-2">{{ f.crop }}</span>
                <v-spacer />
              </div>

              <v-card-item class="pt-4">
                <template #prepend>
                  <v-avatar color="#E4EDDF" size="44">
                    <span class="font-weight-bold" style="color: #1f5d3a">{{ initials(f.name) }}</span>
                  </v-avatar>
                </template>
                <v-card-title class="farmer-name">{{ f.name }}</v-card-title>
                <v-card-subtitle class="text-large-emphasis">{{ f.phone }}</v-card-subtitle>
                <v-card-subtitle>
                  <v-icon icon="mdi-map-marker" size="15" /> {{ f.location }}
                </v-card-subtitle>
              </v-card-item>

              <v-card-text>
                <dl class="ledger">
                  <div>
                    <dt><v-icon icon="mdi-sprout" size="16" /> Crop</dt>
                    <dd>{{ f.crop }}</dd>
                  </div>
                  <div>
                    <dt><v-icon icon="mdi-scale-balance" size="16" /> Quantity</dt>
                    <dd>{{ f.quantity.toLocaleString() }} {{ f.unit }}</dd>
                  </div>

                </dl>
              </v-card-text>

              <v-expand-transition>
                <v-card-text v-if="isFarmerExpanded(f.id)" class="pt-0">
                  <v-divider class="mb-4" />
                  <h3 class="text-subtitle-1 font-weight-bold mb-2">Farmer details</h3>
                  <dl class="ledger">
                    <div>
                      <dt><v-icon icon="mdi-phone-outline" size="16" /> Phone</dt>
                      <dd>{{ f.phone || 'Not provided' }}</dd>
                    </div>
                    <div>
                      <dt><v-icon icon="mdi-map-marker-outline" size="16" /> Location</dt>
                      <dd>{{ f.location || 'Not provided' }}</dd>
                    </div>
                    <div>
                      <dt><v-icon icon="mdi-tag-outline" size="16" /> Variety</dt>
                      <dd>{{ f.variety || 'Not provided' }}</dd>
                    </div>
                    <div>
                      <dt><v-icon icon="mdi-account-badge-outline" size="16" /> Role</dt>
                      <dd>{{ f.role?.name || 'Farmer' }}</dd>
                    </div>
                    <div v-if="f.role?.description">
                      <dt><v-icon icon="mdi-information-outline" size="16" /> About role</dt>
                      <dd>{{ f.role.description }}</dd>
                    </div>
                    
                    <div v-if="f.role_id != null">
                      <dt><v-icon icon="mdi-identifier" size="16" /> Role ID</dt>
                      <dd>{{ f.role_id }}</dd>
                    </div>
                  </dl>
                </v-card-text>
              </v-expand-transition>

              <v-card-actions class="px-4 pb-4">
                <v-btn
                  block
                  color="#1F5D3A"
                  variant="tonal"
                  :append-icon="isFarmerExpanded(f.id) ? 'mdi-chevron-up' : 'mdi-chevron-down'"
                  :aria-expanded="isFarmerExpanded(f.id)"
                  @click.stop="toggleFarmer(f.id)"
                >
                  {{ isFarmerExpanded(f.id) ? 'Hide farmer' : 'View farmer' }}
                </v-btn>
              </v-card-actions>
            </v-card>
          </v-col>
        </v-row>

        <!-- Empty state -->
        <v-sheet v-else-if="!loading" class="text-center pa-10" rounded="lg" border>
          <v-icon icon="mdi-sprout-outline" size="48" color="#4C7A3C" />
          <h3 class="mt-3">No farmers listed for that search yet</h3>
          <p class="text-medium-emphasis mb-4">Try another crop or area, or list your own harvest.</p>
          <v-btn color="#1F5D3A" class="text-none" prepend-icon="mdi-account-plus" @click="dialog = true">
            Add me as a farmer
          </v-btn>
        </v-sheet>
      </v-container>
    </v-main>

    <!-- Add farmer dialog -->
    <v-dialog v-model="dialog" max-width="560" scrollable>
      <v-card rounded="lg">
        <v-card-title class="pt-5 px-6 d-flex align-center">
          <span class="section-title" style="font-size: 1.35rem">Add yourself as a farmer</span>
          <v-spacer />
          <v-btn icon="mdi-close" variant="text" @click="dialog = false" />
        </v-card-title>

        <v-card-text class="px-6">
          <v-form ref="formRef" @submit.prevent="submit">
            <v-text-field v-model="form.name" label="Your name" prepend-inner-icon="mdi-account" :rules="[required]" />
            <v-text-field v-model="form.phone" label="Phone number" prepend-inner-icon="mdi-phone" :rules="[phoneRule]" />
            <v-text-field
              v-model="form.location"
              label="Farm location"
              hint="Town or village, e.g. Ol Kalou"
              prepend-inner-icon="mdi-map-marker"
              :rules="[required]"
            />
            <v-row dense>
              <v-col cols="12">
                <v-text-field v-model="form.variety" label="Crop or variety" prepend-inner-icon="mdi-tag-outline" :rules="[required]" />
              </v-col>
              <v-col cols="7">
                <v-text-field
                  v-model="form.quantity"
                  label="Quantity"
                  type="number"
                  min="1"
                  prepend-inner-icon="mdi-scale-balance"
                  :rules="[required, positive]"
                />
              </v-col>
              <v-col cols="5">
                <v-select v-model="form.unit" :items="units" label="Unit" />
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>

        <v-card-actions class="px-6 pb-5">
          <v-spacer />
          <v-btn variant="text" class="text-none" @click="dialog = false">Cancel</v-btn>
          <v-btn color="#1F5D3A" variant="flat" class="text-none" prepend-icon="mdi-check" :loading="saving" @click="submit">
            Add me to the market
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snack.show" :color="snack.color" timeout="3500" location="bottom">
      {{ snack.text }}
    </v-snackbar>
  </v-app>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Figtree:wght@400;500;600&display=swap');

:deep(.v-application),
:deep(.v-application__wrap) {
  font-family: 'Figtree', system-ui, sans-serif;
}

.brand,
.hero-title,
.section-title,
.farmer-name {
  font-family: 'Bricolage Grotesque', 'Figtree', system-ui, sans-serif;
}

.brand {
  color: #fff;
  font-weight: 800;
  font-size: 1.25rem;
  letter-spacing: -0.01em;
}

/* Hero: planted rows seen from above */
.hero {
  background:
    repeating-linear-gradient(
      100deg,
      rgba(255, 255, 255, 0.045) 0 2px,
      transparent 2px 46px
    ),
    linear-gradient(180deg, #14442b 0%, #1f5d3a 100%);
  padding: 120px 0 72px;
  color: #fff;
}
.hero-inner {
  max-width: 980px;
}
.hero-title {
  font-weight: 800;
  font-size: clamp(2rem, 5.2vw, 3.5rem);
  line-height: 1.05;
  letter-spacing: -0.025em;
}
.hero-sub {
  margin: 16px 0 32px;
  max-width: 52ch;
  font-size: 1.1rem;
  color: #d8e8d6;
}
.search-bar {
  background: #fff;
}

.section-title {
  font-weight: 700;
  font-size: 1.6rem;
  letter-spacing: -0.015em;
  color: #1c2b21;
}

/* Cards */
.farmer-card {
  height: 100%;
  border-color: #d9e2d3;
  overflow: hidden;
}
.crop-band {
  display: flex;
  align-items: center;
  padding: 10px 16px;
  color: #fff;
  font-weight: 600;
}
.farmer-name {
  font-weight: 700;
  font-size: 1.1rem;
}

.ledger > div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px dashed #d9e2d3;
}
.ledger > div:last-child {
  border-bottom: 0;
}
.ledger dt {
  color: #5d6d62;
  font-size: 0.9rem;
}
.ledger dd {
  font-weight: 600;
  color: #1c2b21;
  text-align: right;
}

@media (prefers-reduced-motion: reduce) {
  * {
    transition: none !important;
  }
}
</style>