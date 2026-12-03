<script setup>
import { ref } from 'vue'

const email = ref('')

/* A simple farm landscape (hills, crop rows, barn, silo, sun) used as the
   background of the About section. Swap it for a real photo any time:
   background-image: url('/images/farm-bg.jpg') */
const farmSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 600" preserveAspectRatio="xMidYMax slice">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#cfe8f3"/>
      <stop offset="1" stop-color="#f4f9ec"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="600" fill="url(#sky)"/>
  <circle cx="1330" cy="110" r="52" fill="#f6d36b"/>
  <path d="M0 380 Q250 300 520 360 T1100 340 T1600 370 V600 H0Z" fill="#a9cf8a"/>
  <path d="M0 450 Q300 390 650 440 T1250 430 T1600 450 V600 H0Z" fill="#7fb76a"/>
  <g stroke="#5f9a52" stroke-width="6" fill="none" stroke-linecap="round">
    <path d="M0 520 Q400 480 800 515 T1600 505"/>
    <path d="M0 555 Q400 515 800 550 T1600 540"/>
    <path d="M0 588 Q400 548 800 583 T1600 573"/>
  </g>
  <g transform="translate(180 300)">
    <rect x="0" y="40" width="150" height="100" fill="#b5392e"/>
    <path d="M-12 44 L75 -10 L162 44Z" fill="#8f2a22"/>
    <rect x="50" y="80" width="50" height="60" fill="#f4e9d8"/>
    <path d="M50 80 L100 140 M100 80 L50 140" stroke="#b5392e" stroke-width="4"/>
  </g>
  <rect x="345" y="330" width="34" height="110" fill="#d9d4c7"/>
  <path d="M345 330 a17 17 0 0 1 34 0Z" fill="#a9a395"/>
</svg>`

const farmBg = `url("data:image/svg+xml;utf8,${encodeURIComponent(farmSvg)}")`

const subscribe = () => {
  if (!/^\S+@\S+\.\S+$/.test(email.value)) return
  // TODO: send to your API
  email.value = ''
}
</script>

<template>
  <!-- ================= HERO: words sit on top of the carousel ================= -->
  <section class="hero">
    <v-carousel
      cycle
      hide-delimiters
      show-arrows="hover"
      height="560"
      interval="5000"
    >
      <v-carousel-item
        v-for="n in 4"
        :key="n"
        :src="`/images/carousel${n}.jpg`"
        cover
        gradient="to bottom, rgba(10, 40, 20, 0.45), rgba(10, 40, 20, 0.75)"
      />
    </v-carousel>

    <div class="hero-copy">
      <v-avatar color="#F2C14E" size="84" class="mb-4 elevation-6">
        <v-icon icon="mdi-barn" size="52" color="#14442b" />
      </v-avatar>

      <h1 class="hero-title text-h3 text-md-h2 font-weight-black">
        Fresh from the farm,<br />straight to you
      </h1>

      <p class="hero-sub text-h6 font-weight-bold">
        Grow smarter, sell faster, and source quality produce effortlessly.
      </p>

      
     
    </div>
  </section>

  <!-- ================= ABOUT US: farm in the background ================= -->
  <section class="about" :style="{ backgroundImage: farmBg }">
    <v-container max-width="1200">
      <v-row align="center">
        <v-col cols="12" md="6">
          <v-card class="about-card pa-4 pa-md-6" rounded="xl" elevation="10">
            <div class="d-flex align-center mb-4">
              <v-avatar color="#1F5D3A" size="56" class="mr-4">
                <v-icon icon="mdi-barn" size="34" color="white" />
              </v-avatar>
              <h2 class="text-h4 font-weight-black text-primary">WELCOME TO FARMGET</h2>
            </div>

            <v-card-text class="text-body-1 font-weight-bold pa-0 mb-4">
              FarmGet is the premier digital marketplace bridging the gap between agriculture and
              commerce. Designed for modern growers, the platform allows farmers to showcase their
              upcoming crop projects, project yield timelines, and highlight sustainable farming
              practices.
            </v-card-text>

            <v-card-text class="text-body-1 font-weight-bold pa-0">
              Simultaneously, buyers, wholesalers, and local retailers can discover verified
              produce, place advance orders, and secure reliable supply chains directly from the
              source. With real-time availability updates, transparent pricing, and seamless order
              management, FarmGet transforms traditional agricultural trading into an efficient,
              connected ecosystem. Grow smarter, sell faster, and source fresh quality produce
              effortlessly today.
            </v-card-text>
          </v-card>
        </v-col>

        <v-col cols="12" md="6">
          <v-img
            src="/images/carousel1.jpg"
            cover
            height="420"
            class="about-img elevation-10"
            rounded="xl"
          />
        </v-col>
      </v-row>
    </v-container>
  </section>

  <!-- ================= FOOTER ================= -->
  <footer class="bg-secondary">
    <v-container max-width="1200" class="py-8">
      <v-row>
        <v-col cols="12" md="6">
          <h3 class="text-h6 font-weight-bold mb-2">
            <v-icon icon="mdi-barn" class="mr-1" /> Subscribe to our mailing list
          </h3>
          <p class="mb-4">
            Get the latest updates, fresh harvests, and market updates delivered to your email.
          </p>

          <v-text-field
            v-model="email"
            label="Email address"
            type="email"
            variant="outlined"
            hide-details
            @keyup.enter="subscribe"
          >
            <template #append-inner>
              <v-btn color="primary" class="text-none" @click="subscribe">Subscribe</v-btn>
            </template>
          </v-text-field>

          <div class="mt-5">
            <p class="font-weight-bold mb-1">Follow us on:</p>
            <v-btn icon="mdi-instagram" variant="text" aria-label="Instagram" />
            <v-btn icon="mdi-twitter" variant="text" aria-label="Twitter" />
            <v-btn icon="mdi-facebook" variant="text" aria-label="Facebook" />
          </div>
        </v-col>

        <v-col cols="12" md="6">
          <h3 class="text-h6 font-weight-bold mb-2">Contact information</h3>
          <p class="mb-1">
            <v-icon icon="mdi-map-marker-radius-outline" class="mr-1" />
            The FarmGet Office
          </p>
          <p class="mb-3">345, Main Street Madaraka, Machakos</p>
          <p>
            <v-icon icon="mdi-email-outline" class="mr-1" />
            info@farmget.com
          </p>
        </v-col>
      </v-row>
    </v-container>
  </footer>
</template>

<style scoped>
/* ---------- Hero ---------- */
.hero {
  position: relative;
}
.hero-copy {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 24px;
  color: #fff;
  pointer-events: none; /* lets the carousel arrows stay clickable */
}
.hero-copy .hero-actions {
  pointer-events: auto;
}
.hero-title {
  letter-spacing: -0.02em;
  line-height: 1.05;
  text-shadow: 0 3px 18px rgba(0, 0, 0, 0.55);
}
.hero-sub {
  max-width: 44ch;
  margin: 16px 0 28px;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.55);
}
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
}

/* ---------- About ---------- */
.about {
  background-color: #eaf4e2;
  background-size: cover;
  background-position: bottom center;
  background-repeat: no-repeat;
  padding: 72px 0;
}
.about-card {
  background: rgba(255, 255, 255, 0.94) !important;
}
.about-img {
  border: 6px solid #fff;
}
</style>