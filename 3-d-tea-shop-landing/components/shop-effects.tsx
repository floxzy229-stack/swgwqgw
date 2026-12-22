'use client'

import { useEffect, type ReactNode } from 'react'
import { MotionConfig, motion, useReducedMotion } from 'framer-motion'
import { usePathname } from 'next/navigation'
import { Toaster } from 'sonner'
import Lenis from 'lenis'
import { ElementTheme } from './element-theme'
import { CustomCursor } from './custom-cursor'

export function ShopEffects({ children }: { children: ReactNode }) {
  const route = usePathname()
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    let scroller: Lenis | undefined
    const mount = () => {
      scroller?.destroy()
      if (media.matches || route !== '/') return
      scroller = new Lenis({
        autoRaf: true,
        anchors: { duration: .92 },
        lerp: .125,
        prevent: (node) => node.hasAttribute('data-slot') && ['sheet-overlay', 'dialog-overlay'].includes(node.dataset.slot ?? ''),
      })
    }
    mount()
    media.addEventListener('change', mount)
    return () => {
      media.removeEventListener('change', mount)
      scroller?.destroy()
    }
  }, [route])

  return (
    <MotionConfig reducedMotion="user">
      <ElementTheme />
      {children}
      <CustomCursor />
      <Toaster position="bottom-center" theme="light" closeButton visibleToasts={2} />
    </MotionConfig>
  )
}

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={false}
      viewport={{ once: true, margin: '0px 0px -30px 0px' }}
      whileInView={reduce ? undefined : { y: [22, 0], opacity: [.22, 1] }}
      transition={{ duration: .58, delay, ease: [.2, .76, .35, 1] }}
    >{children}</motion.div>
  )
}
