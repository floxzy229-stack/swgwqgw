'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Menu, ShoppingBag, Volume2, VolumeX } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Brand, Star } from '@/components/brand'
import { useGrove } from '@/lib/store'
import './header.css'

export const links = [
  ['home', 'Home'],
  ['elements', 'Elements'],
  ['tea-shop', 'Tea Shop'],
  ['gift-sets', 'Gift Sets'],
  ['reviews', 'Reviews'],
]

function NavLinks() {
  const [current, setCurrent] = useState('home')
  useEffect(() => {
    const sections = links.map(([id]) => document.getElementById(id))
    let frame = 0
    function measure() {
      const active = sections.filter((section) => section && section.getBoundingClientRect().top <= window.innerHeight * .35)
      setCurrent(active.at(-1)?.id ?? 'home')
      frame = 0
    }
    function update() {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      cancelAnimationFrame(frame)
    }
  }, [])
  return (
    <nav className="desktop-nav" aria-label="Main">
      {links.map(([id, label]) => (
        <a key={id} aria-current={current === id ? 'location' : undefined} href={`#${id}`}>
          {label}<span className="nav-star" aria-hidden="true"><Star /></span>
        </a>
      ))}
    </nav>
  )
}

function MobileMenu() {
  const [open, setOpen] = useState(false)
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button className="open-nav" size="icon" variant="ghost" aria-label="Open navigation" />}><Menu /></SheetTrigger>
      <SheetContent className="menu-sheet" data-lenis-prevent="">
        <SheetHeader><SheetTitle><Brand /></SheetTitle></SheetHeader>
        <nav aria-label="Mobile" className="font-serif">
          {links.map(([id, label]) => (
            <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>{label}<Star /></a>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  )
}

function MusicControl() {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const toggle = async () => {
    const player = audio.current!
    if (player.paused) {
      player.volume = .4
      try {
        await player.play()
      } catch {
        toast.error('Music is unavailable in this browser.')
      }
    } else {
      player.pause()
    }
  }
  const label = playing ? 'Pause grove music' : 'Play grove music'
  return (
    <>
      <audio ref={audio} src="/grove.mp3" loop preload="none" onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <Button className="nav-control sound" size="icon" variant="ghost" aria-label={label} aria-pressed={playing} title={label} onClick={toggle}>
        {playing ? <Volume2 /> : <VolumeX />}
      </Button>
    </>
  )
}

export function Header() {
  const pathname = usePathname()
  const count = useGrove(({ basket }) => basket.reduce((sum, item) => sum + item.quantity, 0))
  const setCartOpen = useGrove((state) => state.setCartOpen)
  const home = pathname === '/'
  return (
    <header className="shop-header">
      <div className="header-bar">
        <Brand />
        {home ? <NavLinks /> : <Link className="back-link" href="/#tea-shop"><ArrowLeft aria-hidden="true" /> Back to shop</Link>}
        <div className="nav-actions">
          <MusicControl />
          <Button id="cart-button" className="nav-control cart-trigger" variant="ghost" aria-haspopup="dialog"
            aria-label={`Open cart, ${count} ${count === 1 ? 'item' : 'items'}`} onClick={() => setCartOpen(true)}>
            <ShoppingBag data-icon="inline-start" />
            <span className="cart-label">Cart</span>
            <span className="item-count" key={count}>{count}</span>
          </Button>
          {home && <MobileMenu />}
        </div>
      </div>
    </header>
  )
}
