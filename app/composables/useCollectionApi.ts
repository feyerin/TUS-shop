import type { Collection, CollectionQuery, CollectionResponse } from '~/type/collection'

export const useCollectionApi = () => {
  const config = useRuntimeConfig()

  const collectionsResponse = useState<CollectionResponse | null>(
    'global-collections-response',
    () => null
  )
  const collectionsFetched = useState<boolean>(
    'global-collections-fetched',
    () => false
  )

  const collections = computed<Collection[]>(
    () => collectionsResponse.value?.data?.collections ?? []
  )

  const getCollections = async (
    params?: CollectionQuery
  ): Promise<CollectionResponse> => {
    const hasParams = Boolean(params && Object.keys(params).length > 0)

    if (!hasParams && collectionsFetched.value && collectionsResponse.value) {
      return collectionsResponse.value
    }

    const res = await $fetch<CollectionResponse>('/api/v1/public/collection', {
      baseURL: config.public.apiBase,
      method: 'GET',
      query: params
    })

    if (!hasParams) {
      collectionsResponse.value = res
      collectionsFetched.value = true
    }

    return res
  }

  return {
    collections,
    collectionsFetched,
    getCollections
  }
}
