<script setup lang="ts">
import type { Product } from "~/type/product"

const props = defineProps<{
  featuredProducts: Product[]
}>()

const { currency } = useFormatter()

const products = computed(() => props.featuredProducts || [])

const featuredProduct = computed(() => products.value[0])

const secondaryProducts = computed(() =>
  products.value.slice(1, 9)
)
</script>

<template>
  <section class="py-20 md:py-0 px-4 md:px-8 max-w-7xl mx-auto">
    <!-- HEADER -->
    <div class="flex items-end justify-between mb-16">
      <h2 class="text-[32px] md:text-[56px] font-light leading-tight">
        Featured
        <span class="italic font-secondary">
          Products
        </span>
      </h2>

      <NuxtLink
        to="/collections/all"
        class="text-[11px] tracking-[0.3em] text-gray-500 hover:text-black transition"
      >
        VIEW ALL
      </NuxtLink>
    </div>

    <!-- GRID -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-6">
      <!-- BIG ITEM -->
      <NuxtLink
        v-if="featuredProduct"
        :to="`/products/${featuredProduct.slug}`"
        class="col-span-2 row-span-2 group flex flex-col border border-gray-200 bg-white transition-colors duration-300 hover:border-black"
      >
        <div class="relative aspect-square w-full overflow-hidden bg-gray-100 shrink-0">
          <span class="absolute top-4 left-4 z-10 bg-black text-white text-[10px] tracking-[0.25em] uppercase px-3 py-1.5">
            Featured Pick
          </span>

          <img
            :src="featuredProduct.imageUrl"
            :alt="featuredProduct.name"
            class="w-full h-full object-contain block transition duration-700 ease-out group-hover:scale-[1.03]"
          />

          <div class="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition duration-500" />
        </div>

        <!-- EDITORIAL SPOTLIGHT INFO -->
        <div class="flex-1 flex flex-col justify-between p-5 md:p-6 border-t border-gray-100">
          <div>
            <p
              v-if="featuredProduct.brandName"
              class="text-[10px] md:text-[11px] tracking-[0.25em] text-gray-400 uppercase mb-1.5"
            >
              {{ featuredProduct.brandName }}
            </p>

            <h3 class="text-lg md:text-2xl font-light leading-snug line-clamp-2">
              {{ featuredProduct.name }}
            </h3>
          </div>

          <div class="flex items-end justify-between gap-4 pt-4 mt-4 border-t border-gray-100">
            <div v-if="!featuredProduct.hidePrice" class="flex items-baseline gap-2.5">
              <p class="text-sm md:text-base font-medium text-gray-900">
                {{
                  currency(
                    featuredProduct.finalPrice > 0
                      ? featuredProduct.finalPrice
                      : featuredProduct.basePrice
                  )
                }}
              </p>

              <p
                v-if="
                  featuredProduct.discountValue > 0 &&
                  featuredProduct.finalPrice > 0 &&
                  featuredProduct.finalPrice !== featuredProduct.basePrice
                "
                class="text-xs text-gray-400 line-through"
              >
                {{ currency(featuredProduct.basePrice) }}
              </p>
            </div>

            <span class="inline-flex items-center gap-2 text-[11px] tracking-[0.22em] uppercase text-gray-900 shrink-0 ml-auto">
              <span>Explore</span>
              <span class="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </span>
          </div>
        </div>
      </NuxtLink>

      <!-- SMALL ITEMS -->
      <NuxtLink
        v-for="product in secondaryProducts"
        :key="product.id"
        :to="`/products/${product.slug}`"
        class="group"
      >
        <div class="relative overflow-hidden aspect-square bg-gray-100">
          <img
            :src="product.imageUrl"
            :alt="product.name"
            class="w-full h-full object-contain block transition duration-700 ease-out group-hover:scale-[1.04]"
          />

          <div class="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition duration-500" />
        </div>

        <!-- TEXT -->
        <div class="mt-3">
          <p class="text-sm font-light line-clamp-1 group-hover:underline underline-offset-4">
            {{ product.name }}
          </p>

          <p class="text-[11px] tracking-[0.2em] text-gray-400 uppercase mt-1">
            {{ product.brandName }}
          </p>

          <div v-if="!product.hidePrice" class="flex items-center gap-2 mt-1">
            <p class="text-xs text-gray-700">
              {{
                currency(
                  product.finalPrice > 0
                    ? product.finalPrice
                    : product.basePrice
                )
              }}
            </p>

            <p
              v-if="
                product.discountValue > 0 &&
                product.finalPrice > 0 &&
                product.finalPrice !== product.basePrice
              "
              class="text-[11px] text-gray-400 line-through"
            >
              {{ currency(product.basePrice) }}
            </p>
          </div>
        </div>
      </NuxtLink>
    </div>
  </section>
</template>