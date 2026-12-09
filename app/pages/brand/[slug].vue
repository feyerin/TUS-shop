<script setup lang="ts">
const route = useRoute()

const slug = computed(() => route.params.slug as string)
const isAllBrand = computed(() => slug.value === 'all')

useHead({
  title: () => (isAllBrand.value ? 'Brands - All' : `Brand - ${slug.value}`)
})

const baseQuery = () => (isAllBrand.value ? {} : { brands: slug.value })
</script>

<template>
  <SectionsProductsListing
    cache-key="brand-products"
    :base-query="baseQuery"
    :hide-brands="!isAllBrand"
    :reset-watchers="[slug]"
    section-class="max-w-7xl mx-auto px-4 md:px-6 py-16 md:py-24"
    grid-class="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4"
    empty-message="There are no products available in this brand."
  />
</template>
