'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import Image from 'next/image'
import dynamic from 'next/dynamic'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ChevronDown, MessageCircleMore, MoveRight } from 'lucide-react'
import { elements, type ElementName, type Product } from '@/lib/shop'
import { useGrove } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { GlassButton } from './glass-button'
import { ElementIcon, useElementPreview } from './element-theme'
import { Ornament, Star } from './brand'
import { Particles } from './particles'
import { SceneBoundary, useSceneSupport } from './three/scene-support'
import './hero.css'

const CharacterScene = dynamic(() => import('./three/character-scene'), { ssr: false })

function ElementLink({ name }: { name: ElementName }) {
  const selected = useGrove((s) => s.element === name)
  const select = useGrove((s) => s.select)
  const press = useElementPreview(name)
  return (
    <a href="#elements" className="stone-link" data-sigil={name} aria-label={`Discover ${name}`} aria-current={selected || undefined}
      onClick={() => select(name)} {...press}>
      <ElementIcon name={name} />
      <span className="stone-caption" aria-hidden="true">{name}</span>
    </a>
  )
}

function LiaIntro({ products }: { products: Product[] }) {
  const [open, setOpen] = useState(false)
  const selected = useGrove((s) => s.element)
  const select = useGrove((s) => s.select)
  const pick = products.find((tea) => tea.element === (selected ?? 'Wind')) ?? products.find((tea) => tea.element !== 'Collection')
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="ghost" className="lia-label" aria-label="Meet Lia, Grove Guardian" />}>
        <span className="lia-greeting"><MessageCircleMore aria-hidden="true" /></span>
        <span className="lia-tag"><span className="font-serif">Lia <Star /></span><span>Grove Guardian</span></span>
      </DialogTrigger>
      <DialogContent className="guardian-popover" data-lenis-prevent="">
        <div className="guardian-portrait"><Image src="/images/portrait.webp" alt="" width={116} height={116} /></div>
        <DialogHeader>
          <DialogTitle className="font-serif">A moment with Lia</DialogTitle>
          <DialogDescription>Welcome to my grove. I tend the tea gardens on these floating islands, where each harvest tastes a little like its home.</DialogDescription>
        </DialogHeader>
        {pick && <>
          <p>My pick for you is <strong>{pick.name}</strong>, a {pick.variety.toLowerCase()} with notes of {pick.notes.toLowerCase()}.</p>
          <GlassButton href="#tea-shop" onClick={() => {
            select(pick.element === 'Collection' ? null : pick.element)
            setOpen(false)
          }}>Explore {pick.name} <MoveRight data-icon="inline-end" /></GlassButton>
        </>}
      </DialogContent>
    </Dialog>
  )
}

function Letters({ text, offset = 0 }: { text: string; offset?: number }) {
  return <span className="title-word">{text.split('').map((letter, i) => (
    <span key={i} style={{ '--letter': offset + i } as CSSProperties}>{letter}</span>
  ))}</span>
}

function Preloader({ loaded }: { loaded: number }) {
  const [expired, setExpired] = useState(false)
  useEffect(() => {
    const guard = setTimeout(() => setExpired(true), 1300)
    return () => clearTimeout(guard)
  }, [])
  if (expired) return null
  return (
    <div className="preloader" aria-hidden="true" data-loaded={loaded >= 2}>
      <div className="load-ring" style={{ '--progress': `${Math.min(100, 12 + loaded * 44)}%` } as CSSProperties}>
        <span className="brand-mark" />
      </div>
    </div>
  )
}

export function Hero({ products }: { products: Product[] }) {
  const placement = useRef<HTMLDivElement>(null)
  const section = useRef<HTMLElement>(null)
  const [loaded, setLoaded] = useState(0)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [visible, setVisible] = useState(true)
  const mode = useSceneSupport()
  const reduced = useReducedMotion()
  const { scrollY } = useScroll()
  const backgroundY = useTransform(scrollY, [0, 950], [0, -85])
  const copyY = useTransform(scrollY, [0, 950], [0, -170])
  const boughY = useTransform(scrollY, [0, 950], [0, -225])
  useMotionValueEvent(scrollY, 'change', (top) => {
    const nowVisible = top < (section.current?.offsetHeight ?? innerHeight)
    if (nowVisible !== visible) setVisible(nowVisible)
  })
  const load = () => setLoaded((n) => n + 1)
  const animate = mode !== 'poster' && !reduced && !failed
  return (
    <section ref={section} className="grove-hero" aria-label="The floating tea grove" data-playing={visible}>
      <motion.div className="grove-sky" style={reduced ? undefined : { y: backgroundY }}>
        <Image src="/images/grove.webp" alt="" className="sky-landscape" preload width={1344} height={756} onLoad={load} onError={load} />
        <div className="mist mist-left" /><div className="mist mist-right" />
      </motion.div>
      <div className="daylight" />
      <div className="portrait-layers" role="img" aria-label="Lia, a mint-haired guardian holding a porcelain teacup in a floating tea garden" data-rendered={animate && ready}>
        <div ref={placement} className="lia-guide">
          <picture>
            <source media="(max-width: 600px)" srcSet="/images/lia-small.webp" />
            <img src="/images/lia.webp" alt="" width={1024} height={1024} fetchPriority="high" decoding="async" onLoad={load} onError={load} />
          </picture>
          <span className="tea-steam"><i /><i /><i /></span>
        </div>
        {animate && <div className="portrait-canvas" aria-hidden="true">
          <SceneBoundary onFail={() => setFailed(true)}>
            <CharacterScene placement={placement} playing={visible} lite={mode === 'lite'} onReady={() => setReady(true)} onFail={() => setFailed(true)} />
          </SceneBoundary>
        </div>}
      </div>
      <motion.div className="tea-bough" style={reduced ? undefined : { y: boughY }} />
      <Particles />
      <motion.div className="hero-copy" style={reduced ? undefined : { y: copyY }}>
        <Ornament className="hero-crown" />
        <h1 className="font-serif" aria-label="Aetheria Tea">
          <span aria-hidden="true"><Letters text="Aetheria" /></span>{' '}
          <span className="tea-title" aria-hidden="true">
            <span className="title-wing"><Star /></span><Letters text="Tea" offset={8} /><span className="title-wing"><Star /></span>
          </span>
        </h1>
        <p className="hero-description text-balance">Collectible teas &amp; gift sets infused with the magic of five elements.</p>
        <GlassButton href="#elements" className="hero-cta font-serif">
          <Star /> Enter the Grove <MoveRight data-icon="inline-end" />
        </GlassButton>
        <nav aria-label="Explore the five elements" className="stones">
          {elements.map((name) => <ElementLink name={name} key={name} />)}
        </nav>
      </motion.div>
      <LiaIntro products={products} />
      <a href="#elements" className="scroll-gem" aria-label="Scroll to elements"><span><ChevronDown /></span></a>
      <Preloader loaded={loaded} />
    </section>
  )
}
