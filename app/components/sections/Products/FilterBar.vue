<script setup lang="ts">
import { useDebounceFn } from '@vueuse/core'

const props = withDefaults(
  defineProps<{
    search: string
    brands: string[]
    orderBy: string
    totalItems: number
    hideBrands?: boolean
  }>(),
  {
    hideBrands: false
  }
)

const emit = defineEmits<{
  'update:search': [value: string]
  'update:brands': [value: string[]]
  'update:orderBy': [value: string]
}>()

const sortOptions = [
  { label: 'Newest', value: '-created_at' },
  { label: 'Oldest', value: 'created_at' }
]

const {
  brands: brandList,
  brandsFetched,
  getBrands
} = useBrandApi()

const isDrawerOpen = ref(false)
const loadingOptions = ref(false)

// Top-bar search input (debounced)
const searchInput = ref(props.search)

// Draft state inside drawer
const draftSearch = ref(props.search)
const draftBrands = ref<string[]>([...props.brands])
const draftOrderBy = ref(props.orderBy)

const brandNameMap = computed(() => {
  const map = new Map<string, string>()
  for (const b of brandList.value) {
    map.set(b.slug, b.name)
  }
  return map
})

const activeFilterCount = computed(() => {
  let count = 0
  if (props.search.trim()) count++
  if (!props.hideBrands) count += props.brands.length
  return count
})

const ensureFilterOptions = async () => {
  if (props.hideBrands || brandsFetched.value) return

  loadingOptions.value = true
  try {
    await getBrands()
  } catch (err) {
    console.error('Failed fetch brands for filter', err)
  } finally {
    loadingOptions.value = false
  }
}

onMounted(() => {
  ensureFilterOptions()
})

watch(
  () => props.search,
  (val) => {
    searchInput.value = val
  }
)

const debouncedEmitSearch = useDebounceFn((value: string) => {
  emit('update:search', value.trim())
}, 400)

const onTopSearchInput = () => {
  debouncedEmitSearch(searchInput.value)
}

const submitTopSearch = () => {
  emit('update:search', searchInput.value.trim())
}

const clearTopSearch = () => {
  searchInput.value = ''
  emit('update:search', '')
}

const onOrderByChange = (event: Event) => {
  const target = event.target as HTMLSelectElement
  emit('update:orderBy', target.value)
}

const openDrawer = () => {
  draftSearch.value = props.search
  draftBrands.value = [...props.brands]
  draftOrderBy.value = props.orderBy
  isDrawerOpen.value = true
  ensureFilterOptions()
}

const closeDrawer = () => {
  isDrawerOpen.value = false
}

const selectBrand = (slug: string) => {
  if (draftBrands.value.includes(slug)) {
    draftBrands.value = []
  } else {
    draftBrands.value = [slug]
  }
}

const applyDrawerFilters = () => {
  const trimmedSearch = draftSearch.value.trim()
  searchInput.value = trimmedSearch
  emit('update:search', trimmedSearch)
  if (!props.hideBrands) {
    emit('update:brands', [...draftBrands.value])
  }
  emit('update:orderBy', draftOrderBy.value)
  closeDrawer()
}

const resetDrawerFilters = () => {
  draftSearch.value = ''
  draftBrands.value = []
  draftOrderBy.value = '-created_at'
}

const clearAllFilters = () => {
  searchInput.value = ''
  emit('update:search', '')
  if (!props.hideBrands) {
    emit('update:brands', [])
  }
}

const removeBrand = (slug: string) => {
  emit(
    'update:brands',
    props.brands.filter(b => b !== slug)
  )
}

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && isDrawerOpen.value) {
    closeDrawer()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div class="mb-6 md:mb-8">
    <!-- TOP BAR -->
    <div class="flex flex-wrap items-center justify-between gap-4 text-sm">
      <div class="flex items-center gap-4 md:gap-6">
        <button
          type="button"
          class="flex items-center gap-2 text-xs md:text-sm tracking-[0.15em] uppercase hover:opacity-70 transition"
          @click="openDrawer"
        >
          <Icon
            name="heroicons:adjustments-horizontal"
            class="w-4 h-4"
          />
          <span>Filter</span>
          <span
            v-if="activeFilterCount > 0"
            class="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] bg-black text-white rounded-full tracking-normal"
          >
            {{ activeFilterCount }}
          </span>
        </button>

        <!-- INLINE SEARCH (DESKTOP / TABLET) -->
        <div class="relative hidden sm:block w-48 md:w-64">
          <Icon
            name="heroicons:magnifying-glass"
            class="w-4 h-4 text-gray-400 absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            v-model="searchInput"
            type="text"
            placeholder="Search products..."
            class="w-full pl-6 pr-6 py-1.5 text-xs md:text-sm bg-transparent border-b border-gray-200 focus:border-black outline-none transition placeholder:text-gray-400"
            @input="onTopSearchInput"
            @keydown.enter="submitTopSearch"
          />
          <button
            v-if="searchInput"
            type="button"
            class="absolute right-0 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black"
            aria-label="Clear search"
            @click="clearTopSearch"
          >
            <Icon name="heroicons:x-mark" class="w-4 h-4" />
          </button>
        </div>
      </div>

      <div class="flex items-center gap-4 md:gap-6">
        <!-- ORDER BY -->
        <div class="relative flex items-center gap-1.5 text-xs md:text-sm">
          <span class="text-gray-500 hidden sm:inline">
            Order by:
          </span>

          <select
            :value="orderBy"
            class="appearance-none bg-transparent pr-5 cursor-pointer outline-none"
            @change="onOrderByChange"
          >
            <option
              v-for="item in sortOptions"
              :key="item.value"
              :value="item.value"
            >
              {{ item.label }}
            </option>
          </select>

          <Icon
            name="heroicons:chevron-down"
            class="w-4 h-4 absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none"
          />
        </div>

        <!-- TOTAL -->
        <span class="text-xs md:text-sm text-gray-500 whitespace-nowrap">
          {{ totalItems }} Items
        </span>
      </div>
    </div>

    <!-- ACTIVE FILTER CHIPS -->
    <div
      v-if="activeFilterCount > 0"
      class="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-gray-100"
    >
      <span
        v-if="search.trim()"
        class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-gray-100 text-xs text-gray-800"
      >
        <span>Search: "{{ search }}"</span>
        <button
          type="button"
          class="text-gray-500 hover:text-black"
          aria-label="Remove search filter"
          @click="clearTopSearch"
        >
          <Icon name="heroicons:x-mark" class="w-3.5 h-3.5" />
        </button>
      </span>

      <template v-if="!hideBrands">
        <span
          v-for="slug in brands"
          :key="`brand-${slug}`"
          class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-gray-100 text-xs text-gray-800"
        >
          <span>Brand: {{ brandNameMap.get(slug) || slug }}</span>
          <button
            type="button"
            class="text-gray-500 hover:text-black"
            :aria-label="`Remove brand ${slug}`"
            @click="removeBrand(slug)"
          >
            <Icon name="heroicons:x-mark" class="w-3.5 h-3.5" />
          </button>
        </span>
      </template>

      <button
        type="button"
        class="text-xs text-gray-500 underline underline-offset-4 hover:text-black ml-1"
        @click="clearAllFilters"
      >
        Clear all
      </button>
    </div>

    <!-- FILTER DRAWER -->
    <Teleport to="body">
      <Transition name="filter-fade">
        <div
          v-if="isDrawerOpen"
          class="fixed inset-0 z-[10000] flex"
        >
          <!-- BACKDROP -->
          <div
            class="absolute inset-0 bg-black/30 backdrop-blur-sm"
            @click="closeDrawer"
          />

          <!-- PANEL -->
          <div class="relative w-full max-w-sm bg-white h-full flex flex-col shadow-2xl">
            <!-- HEADER -->
            <div class="flex items-center justify-between px-6 py-5 border-b border-gray-100">
              <h2 class="text-xs tracking-[0.25em] uppercase font-medium">
                Filter &amp; Sort
              </h2>
              <button
                type="button"
                class="text-gray-500 hover:text-black transition"
                aria-label="Close filter drawer"
                @click="closeDrawer"
              >
                <Icon name="heroicons:x-mark" class="w-5 h-5" />
              </button>
            </div>

            <!-- BODY -->
            <div class="flex-1 overflow-y-auto px-6 py-6 space-y-8">
              <!-- SEARCH -->
              <div>
                <p class="text-[11px] tracking-[0.2em] text-gray-400 uppercase mb-3">
                  Search
                </p>
                <div class="relative">
                  <Icon
                    name="heroicons:magnifying-glass"
                    class="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                  <input
                    v-model="draftSearch"
                    type="text"
                    placeholder="Search product name..."
                    class="w-full pl-9 pr-8 py-2.5 text-sm border border-gray-200 focus:border-black outline-none transition"
                    @keydown.enter="applyDrawerFilters"
                  />
                  <button
                    v-if="draftSearch"
                    type="button"
                    class="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black"
                    aria-label="Clear search"
                    @click="draftSearch = ''"
                  >
                    <Icon name="heroicons:x-mark" class="w-4 h-4" />
                  </button>
                </div>
              </div>

              <!-- ORDER BY -->
              <div>
                <p class="text-[11px] tracking-[0.2em] text-gray-400 uppercase mb-3">
                  Order By
                </p>
                <div class="grid grid-cols-2 gap-2">
                  <button
                    v-for="item in sortOptions"
                    :key="item.value"
                    type="button"
                    class="py-2.5 px-3 text-xs tracking-[0.1em] border transition text-center"
                    :class="
                      draftOrderBy === item.value
                        ? 'border-black bg-black text-white'
                        : 'border-gray-200 text-gray-700 hover:border-black'
                    "
                    @click="draftOrderBy = item.value"
                  >
                    {{ item.label }}
                  </button>
                </div>
              </div>

              <!-- BRANDS -->
              <div v-if="!hideBrands">
                <p class="text-[11px] tracking-[0.2em] text-gray-400 uppercase mb-3">
                  Brands
                </p>

                <div
                  v-if="loadingOptions && brandList.length === 0"
                  class="text-xs text-gray-400"
                >
                  Loading brands...
                </div>

                <div
                  v-else-if="brandList.length === 0"
                  class="text-xs text-gray-400"
                >
                  No brands available
                </div>

                <div v-else class="space-y-2.5">
                  <label
                    v-for="brand in brandList"
                    :key="brand.id"
                    class="flex items-center gap-3 cursor-pointer text-sm text-gray-700 hover:text-black"
                  >
                    <input
                      type="radio"
                      name="brand-filter"
                      :checked="draftBrands.includes(brand.slug)"
                      class="w-4 h-4 accent-black cursor-pointer"
                      @change="selectBrand(brand.slug)"
                    />
                    <span>{{ brand.name }}</span>
                  </label>
                </div>
              </div>
            </div>

            <!-- FOOTER -->
            <div class="border-t border-gray-100 p-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                class="py-3 border border-gray-300 text-xs tracking-[0.2em] uppercase hover:border-black transition"
                @click="resetDrawerFilters"
              >
                Reset
              </button>
              <button
                type="button"
                class="py-3 bg-black text-white text-xs tracking-[0.2em] uppercase hover:bg-gray-800 transition"
                @click="applyDrawerFilters"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.filter-fade-enter-active,
.filter-fade-leave-active {
  transition: opacity 0.25s ease;
}

.filter-fade-enter-from,
.filter-fade-leave-to {
  opacity: 0;
}
</style>
