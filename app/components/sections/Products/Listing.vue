<script setup lang="ts">
import type { WatchSource } from 'vue'
import type { ProductQuery } from '~/type/product'

const props = withDefaults(
  defineProps<{
    cacheKey: string
    baseQuery?: () => Partial<ProductQuery>
    maxItems?: number
    hideBrands?: boolean
    resetWatchers?: WatchSource[]
    emptyMessage?: string
    sectionClass?: string
    gridClass?: string
  }>(),
  {
    hideBrands: false,
    emptyMessage: 'There are no products available matching your filters.',
    sectionClass: 'px-6 py-24 max-w-7xl mx-auto',
    gridClass: 'grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4'
  }
)

const {
  page,
  search,
  selectedBrands,
  orderBy,
  products,
  totalItems,
  hasMore,
  loading,
  error,
  loadMore
} = await useProductListing({
  key: props.cacheKey,
  maxItems: props.maxItems,
  baseQuery: props.baseQuery,
  resetWatchers: props.resetWatchers
})
</script>

<template>
  <section :class="sectionClass">
    <SectionsProductsFilterBar
      v-model:search="search"
      v-model:brands="selectedBrands"
      v-model:orderBy="orderBy"
      :total-items="totalItems"
      :hide-brands="hideBrands"
    />

    <!-- GRID -->
    <div
      v-if="products.length > 0"
      :class="[gridClass, { 'opacity-60 pointer-events-none': loading && page === 1 }]"
      class="transition-opacity"
    >
      <SectionsProductsCard
        v-for="p in products"
        :key="p.id"
        :name="p.name"
        :slug="p.slug"
        :price="p.finalPrice"
        :imageUrl="p.imageUrl"
        :brand="p.brandName"
        :soldOut="p.status === 'OUT_OF_STOCK'"
      />
    </div>

    <!-- INITIAL LOADING -->
    <div
      v-else-if="loading"
      class="flex items-center justify-center py-20 md:py-28"
    >
      <span class="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin" />
    </div>

    <!-- EMPTY STATE -->
    <div
      v-else-if="!loading && !error"
      class="flex flex-col items-center justify-center py-20 md:py-28 text-center"
    >
      <Icon
        name="heroicons:shopping-bag"
        class="w-10 h-10 text-gray-300 mb-4"
      />

      <h3 class="text-base md:text-lg font-medium text-gray-900">
        No products found
      </h3>

      <p class="text-sm text-gray-500 mt-2">
        {{ emptyMessage }}
      </p>
    </div>

    <!-- LOAD MORE -->
    <div
      v-if="products.length && hasMore"
      class="flex justify-center mt-10 md:mt-14"
    >
      <button
        :disabled="loading"
        class="min-w-[140px] h-11 px-8 bg-black text-white text-xs md:text-sm tracking-[0.2em] hover:bg-gray-800 transition disabled:opacity-50 flex items-center justify-center"
        @click="loadMore"
      >
        <span
          v-if="loading"
          class="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"
        />
        <span v-else>
          LOAD MORE
        </span>
      </button>
    </div>

    <!-- ERROR -->
    <div
      v-if="error"
      class="text-center text-red-500 text-sm mt-6"
    >
      Failed to load products
    </div>
  </section>
</template>
