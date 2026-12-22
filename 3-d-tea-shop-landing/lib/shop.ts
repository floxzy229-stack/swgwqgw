import type { EntryData } from 'v0-cms'
import type config from '@/v0-cms.config'

export type Product = EntryData<typeof config, 'products'> & { id: string }
export type Review = EntryData<typeof config, 'reviews'> & { id: string }
export type ElementName = Exclude<Product['element'], 'Collection'>
export type BasketItem = { id: string; quantity: number }
export type OrderLine = BasketItem & { product: Product }
export const maxQuantity = 12

export const elements: ElementName[] = ['Wind', 'Flame', 'Water', 'Forest', 'Frost']

export function asElement(value?: string) {
  return elements.find((name) => name === value) ?? null
}

export function resolveLines(basket: BasketItem[], products: Product[]): OrderLine[] {
  return basket.flatMap((item) => {
    const product = products.find((product) => product.id === item.id)
    return product ? [{ ...item, product }] : []
  })
}

export function totalCents(lines: OrderLine[]) {
  return lines.reduce((sum, { product, quantity }) => sum + product.priceCents * quantity, 0)
}

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export function price(cents: number) {
  return currency.format(cents / 100).replace(/\.00$/, '')
}
