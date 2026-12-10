<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    image?: string
    images?: string[]
    buttonText?: string
    buttonLink?: string
    reverse?: boolean
    interval?: number
  }>(),
  {
    buttonText: "DISCOVER",
    buttonLink: "/",
    reverse: false,
    images: () => [],
    interval: 4500
  }
)

const current = ref(0)
const touchStartX = ref(0)

let timer: ReturnType<typeof setInterval> | null = null

const slides = computed(() => {
  if (props.images && props.images.length) return props.images
  if (props.image) return [props.image]
  return []
})

const hasMultiple = computed(() => slides.value.length > 1)

const counter = computed(() => {
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${pad(current.value + 1)} / ${pad(slides.value.length)}`
})

function goTo(index: number) {
  current.value = (index + slides.value.length) % slides.value.length
}

function next() {
  goTo(current.value + 1)
}

function prev() {
  goTo(current.value - 1)
}

function stopAutoplay() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

function startAutoplay() {
  stopAutoplay()
  if (hasMultiple.value) {
    timer = setInterval(next, props.interval)
  }
}

function onTouchStart(e: TouchEvent) {
  const touch = e.touches[0]
  if (!touch) return
  touchStartX.value = touch.clientX
}

function onTouchEnd(e: TouchEvent) {
  const touch = e.changedTouches[0]
  if (!touch) return

  const diff = touch.clientX - touchStartX.value
  if (Math.abs(diff) < 50) return

  if (diff < 0) next()
  else prev()

  startAutoplay()
}

function onManualNav(action: () => void) {
  action()
  startAutoplay()
}

watch(slides, () => {
  current.value = 0
  startAutoplay()
})

onMounted(() => {
  startAutoplay()
})

onBeforeUnmount(() => {
  stopAutoplay()
})
</script>

<template>
  <section class="py-28 px-6">
    <div
      :class="[
        'max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center',
        reverse ? 'md:[&>*:first-child]:order-2' : ''
      ]"
    >
      <!-- IMAGE SLIDER -->
      <div
        class="group relative aspect-square overflow-hidden bg-neutral-100 select-none"
        role="region"
        aria-roledescription="carousel"
        :aria-label="title"
        tabindex="0"
        @mouseenter="stopAutoplay"
        @mouseleave="startAutoplay"
        @touchstart.passive="onTouchStart"
        @touchend.passive="onTouchEnd"
        @keydown.left.prevent="onManualNav(prev)"
        @keydown.right.prevent="onManualNav(next)"
      >
        <!-- Slides -->
        <img
          v-for="(src, i) in slides"
          :key="src + i"
          :src="src"
          :alt="`${title} - ${i + 1}`"
          draggable="false"
          class="absolute inset-0 w-full h-full object-cover transition-all duration-[1200ms] ease-out"
          :class="
            i === current
              ? 'opacity-100 scale-100'
              : 'opacity-0 scale-105 pointer-events-none'
          "
        />

        <!-- Gradient bawah supaya kontrol tetap terbaca -->
        <div
          v-if="hasMultiple"
          class="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/35 to-transparent"
        />

        <!-- Arrows -->
        <template v-if="hasMultiple">
          <button
            type="button"
            aria-label="Previous slide"
            class="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-11 h-11 grid place-items-center rounded-full bg-white/80 backdrop-blur text-[#292929] shadow-sm opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 focus-visible:opacity-100 focus-visible:translate-x-0 hover:bg-white transition duration-300"
            @click="onManualNav(prev)"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M15 5l-7 7 7 7" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>

          <button
            type="button"
            aria-label="Next slide"
            class="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-11 h-11 grid place-items-center rounded-full bg-white/80 backdrop-blur text-[#292929] shadow-sm opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 focus-visible:opacity-100 focus-visible:translate-x-0 hover:bg-white transition duration-300"
            @click="onManualNav(next)"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M9 5l7 7-7 7" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </template>

        <!-- Indicators -->
        <div
          v-if="hasMultiple"
          class="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2"
        >
          <button
            v-for="(_, i) in slides"
            :key="i"
            type="button"
            :aria-label="`Go to slide ${i + 1}`"
            :aria-current="i === current"
            class="h-[3px] rounded-full transition-all duration-500"
            :class="i === current ? 'w-8 bg-white' : 'w-3 bg-white/50 hover:bg-white/80'"
            @click="onManualNav(() => goTo(i))"
          />
        </div>
      </div>

      <!-- TEXT -->
      <div class="max-w-md">
        <p
          v-if="subtitle"
          class="text-xs tracking-[0.3em] mb-4 text-gray-500"
        >
          {{ subtitle }}
        </p>

        <h2 class="font-secondary italic font-light text-5xl md:text-6xl leading-tight mb-6 text-[#292929]">
          {{ title }}
        </h2>

        <NuxtLink
          :to="buttonLink"
          class="inline-block text-xs tracking-[0.25em] border-b border-black pb-1 hover:opacity-60 transition"
        >
          {{ buttonText }}
        </NuxtLink>
      </div>
    </div>
  </section>
</template>