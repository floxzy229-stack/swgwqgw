import type { Metadata, Viewport } from 'next'
import { Marcellus, Nunito_Sans } from 'next/font/google'
import { ShopEffects } from '@/components/shop-effects'
import { Header } from '@/components/header'
import './globals.css'

const display = Marcellus({ weight: '400', subsets: ['latin'], variable: '--font-marcellus', display: 'swap' })
const body = Nunito_Sans({ subsets: ['latin'], variable: '--font-nunito', display: 'swap' })

export const metadata: Metadata = {
  title: { default: 'Aetheria Tea — Elemental Teas & Gift Sets', template: '%s · Aetheria Tea' },
  description: 'Visit Lia in the floating tea grove and explore five collectible loose-leaf teas, from floral Zephyr Bloom to spiced Ember Chai.',
  icons: { icon: '/tea.png', apple: '/apple-icon.png' },
}

export const viewport: Viewport = {
  colorScheme: 'light', themeColor: '#f9fcf5', width: 'device-width', initialScale: 1, userScalable: true,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} bg-background`}>
      <body className="font-sans antialiased">
        <a className="skip-link" href="#main">Skip to content</a>
        <ShopEffects>
          <Header />
          {children}
        </ShopEffects>
      </body>
    </html>
  )
}
