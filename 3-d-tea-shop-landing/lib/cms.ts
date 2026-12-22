import { cache } from 'react'
import { createCms } from 'v0-cms'
import config from '@/v0-cms.config'

const cms = createCms({ config })

function published<T extends { status: string; order: number }>(entries: { slug: string; data: T }[]) {
  return entries
    .filter(({ data }) => data.status === 'published')
    .sort((a, b) => a.data.order - b.data.order)
    .map(({ slug, data }) => ({ id: slug, ...data }))
}

export const getProducts = cache(async () => published(await cms.getEntries('products')))
export const getReviews = cache(async () => published(await cms.getEntries('reviews')))
export const getShop = cache(async () => (await cms.getEntry('shop', 'details'))?.data)
