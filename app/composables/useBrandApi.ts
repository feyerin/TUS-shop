// composables/useBrandApi.ts

import type { BaseAPIResponse } from '~/type/base-response'
import type { Brand, BrandQuery, BrandResponse } from '~/type/brand'
import type { ProductListResponse, ProductQuery } from '~/type/product'

export const useBrandApi = () => {
  const config = useRuntimeConfig()

  const brandsResponse = useState<BrandResponse | null>(
    'global-brands-response',
    () => null
  )
  const brandsFetched = useState<boolean>(
    'global-brands-fetched',
    () => false
  )

  const brands = computed<Brand[]>(
    () => brandsResponse.value?.data?.brands ?? []
  )

  const getBrands = async (params?: BrandQuery): Promise<BrandResponse> => {
    const hasParams = Boolean(params && Object.keys(params).length > 0)

    if (!hasParams && brandsFetched.value && brandsResponse.value) {
      return brandsResponse.value
    }

    const res = await $fetch<BrandResponse>('/api/v1/public/brand', {
      baseURL: config.public.apiBase,
      method: 'GET',
      query: params
    })

    if (!hasParams) {
      brandsResponse.value = res
      brandsFetched.value = true
    }

    return res
  }

  const getProductByBrands = async (
    params?: ProductQuery
  ): Promise<BaseAPIResponse<ProductListResponse>> => {
    return await $fetch('/api/v1/public/product', {
      baseURL: config.public.apiBase,
      method: 'GET',
      query: params
    })
  }

  return {
    brands,
    brandsFetched,
    getBrands,
    getProductByBrands
  }
}
