<script setup lang="ts">
useHead({
  title: 'Collections - New In'
})
</script>

<template>
  <SectionsProductsListing
    cache-key="new"
    :max-items="30"
    grid-class="grid grid-cols-2 md:grid-cols-4 gap-2"
    empty-message="There are no products available at the moment."
  />
</template>
