import { defineCollection, defineConfig, fields } from 'v0-cms/config'
import { z } from 'zod'

const publishable = z.object({
  status: z.enum(['draft', 'published']).default('draft'),
  order: z.int().nonnegative().default(0),
})

const localArt = fields.image().regex(/^\/(?:images|v0-cms)\/[\w/-]+\.(?:avif|webp|png|jpe?g)$/i)

export default defineConfig({
  collections: {
    products: defineCollection({
      label: 'Teas & Gift Sets',
      body: false,
      titleField: 'name',
      schema: publishable.extend({
        name: z.string().trim().min(1).max(60),
        element: z.enum(['Wind', 'Flame', 'Water', 'Forest', 'Frost', 'Collection']),
        variety: z.string().min(1).max(50),
        notes: z.string().min(1).max(85),
        description: fields.textarea().min(1).max(480),
        brewing: fields.textarea().min(1).max(280),
        weight: z.string().min(1).max(30),
        priceCents: z.int().min(1).max(1000000).meta({ title: 'Price in US cents' }),
        image: localArt,
      }),
    }),
    reviews: defineCollection({
      label: 'Tea Reviews',
      body: false,
      titleField: 'name',
      schema: publishable.extend({
        name: z.string().min(1).max(50),
        photo: localArt.optional(),
        rating: z.int().min(1).max(5),
        quote: fields.textarea().min(1).max(400),
        product: fields.reference('products'),
        sample: z.boolean().default(true),
      }),
    }),
    shop: defineCollection({
      label: 'Shop Details',
      body: false,
      schema: z.object({
        title: z.string().min(1),
        newsletterEmail: fields.email(),
      }),
    }),
  },
})
