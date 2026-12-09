<script setup lang="ts">
const route = useRoute()

const category = computed(() => route.params.category as string)
const isAllCategory = computed(() => category.value === 'all')

useHead({
  title: () =>
    isAllCategory.value
      ? 'Collections - All'
      : `Collections - ${category.value}`
})

const baseQuery = () =>
  isAllCategory.value ? {} : { categories: category.value }
</script>

<template>
  <SectionsProductsListing
    cache-key="collection-products"
    :base-query="baseQuery"
    :reset-watchers="[category]"
    grid-class="grid grid-cols-2 md:grid-cols-4 gap-6"
    empty-message="There are no products available in this category."
  />
</template>
