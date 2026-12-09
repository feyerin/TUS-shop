<script setup lang="ts">
useHead({
  title: 'Collections - Sales'
})

const baseQuery = () => ({
  tags: 'sales'
})
</script>

<template>
  <SectionsProductsListing
    cache-key="sale"
    :base-query="baseQuery"
    grid-class="grid grid-cols-2 md:grid-cols-4 gap-2"
  />
</template>
