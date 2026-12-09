import type { WatchSource } from 'vue'
import type { Product, ProductQuery } from '~/type/product'

export interface UseProductListingOptions {
  key: string
  limit?: number
  maxItems?: number
  defaultOrderBy?: string
  baseQuery?: () => Partial<ProductQuery>
  resetWatchers?: WatchSource[]
}

export const useProductListing = async (options: UseProductListingOptions) => {
  const { getProducts } = useProductApi()

  const limit = options.limit ?? 12
  const defaultOrderBy = options.defaultOrderBy ?? '-created_at'

  const page = ref(1)
  const search = ref('')
  const selectedBrands = ref<string[]>([])
  const orderBy = ref(defaultOrderBy)

  const products = ref<Product[]>([])
  const totalItems = ref(0)
  const hasMore = ref(false)

  const {
    data,
    pending: loading,
    error,
    refresh
  } = await useAsyncData(
    options.key,
    async () => {
      const base = options.baseQuery?.() ?? {}
      const brandsParam =
        base.brands ||
        (selectedBrands.value.length ? selectedBrands.value.join(',') : undefined)

      return await getProducts({
        page: page.value,
        limit,
        orderBy: orderBy.value || undefined,
        search: search.value.trim() || undefined,
        brands: brandsParam,
        categories: base.categories,
        tags: base.tags
      })
    },
    {
      watch: [page]
    }
  )

  watch(
    data,
    (response) => {
      if (!response) return

      const incoming = response.data?.products || []
      const pagination = response.pagination

      if (page.value === 1) {
        products.value = incoming
      } else {
        products.value.push(...incoming)
      }

      const hasActiveUserFilters =
        Boolean(search.value.trim()) || selectedBrands.value.length > 0

      if (
        options.maxItems &&
        !hasActiveUserFilters &&
        products.value.length >= options.maxItems
      ) {
        products.value = products.value.slice(0, options.maxItems)
        totalItems.value = Math.min(
          pagination?.totalItems ?? products.value.length,
          options.maxItems
        )
        hasMore.value = false
        return
      }

      totalItems.value = pagination?.totalItems ?? products.value.length
      hasMore.value = pagination
        ? page.value < pagination.totalPages
        : incoming.length >= limit
    },
    { immediate: true }
  )

  const resetAndRefresh = () => {
    if (page.value !== 1) {
      page.value = 1
    } else {
      refresh()
    }
  }

  const filterSignature = computed(() =>
    JSON.stringify({
      search: search.value.trim(),
      brands: [...selectedBrands.value].sort(),
      orderBy: orderBy.value,
      base: options.baseQuery?.() ?? {}
    })
  )

  watch(filterSignature, () => {
    resetAndRefresh()
  })

  if (options.resetWatchers?.length) {
    watch(options.resetWatchers, () => {
      search.value = ''
      selectedBrands.value = []
      orderBy.value = defaultOrderBy
    })
  }

  const loadMore = () => {
    if (loading.value || !hasMore.value) return
    page.value++
  }

  return {
    page,
    search,
    selectedBrands,
    orderBy,
    products,
    totalItems,
    hasMore,
    loading,
    error,
    loadMore,
    refresh
  }
}
