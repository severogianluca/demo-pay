import configPromise from '@payload-config'
import { getPayload, type CollectionSlug } from 'payload'
import { unstable_cache } from 'next/cache'

// Se NON hai la collection "redirects", TypeScript non la conosce.
// La castiamo a CollectionSlug per non far esplodere il type-check.
// Poi comunque facciamo un check runtime prima di usare la collection.
const REDIRECTS_SLUG = 'redirects' as unknown as CollectionSlug

export async function getRedirects(depth = 1) {
  try {
    const payload = await getPayload({ config: configPromise })

    // Se la collection "redirects" NON esiste nel config, ritorniamo lista vuota
    if (!payload?.collections || !('redirects' in payload.collections)) {
      return []
    }

    const { docs } = await payload.find({
      collection: REDIRECTS_SLUG,
      depth,
      limit: 0,
      pagination: false,
    })

    return docs ?? []
  } catch (err) {
    // Non blocchiamo il rendering del sito/admin
    console.warn('[getRedirects] Unable to load redirects. Returning empty list.', err)
    return []
  }
}

/**
 * Cachea tutti i redirects insieme (se esistono), altrimenti cachea [].
 */
export const getCachedRedirects = () =>
  unstable_cache(async () => getRedirects(), ['redirects'], {
    tags: ['redirects'],
  })
