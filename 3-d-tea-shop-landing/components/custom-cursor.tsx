'use client'

import { useEffect, useRef } from 'react'
import { Star } from './brand'

export function CustomCursor() {
  const cursor = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = cursor.current!
    const media = matchMedia('(pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)')
    const points = Array.from(el.children, (item) => ({ item: item as HTMLElement, x: 0, y: 0 })).reverse()
    const root = document.documentElement
    let x = 0
    let y = 0
    let frame = 0
    const hide = () => {
      cancelAnimationFrame(frame)
      frame = 0
      delete root.dataset.cursor
    }
    function draw() {
      points.forEach((p, i) => {
        const target = points[i - 1] ?? { x, y }
        const amount = i ? .48 : 1
        p.x += (target.x - p.x) * amount
        p.y += (target.y - p.y) * amount
        p.item.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`
      })
      const last = points[points.length - 1]
      frame = Math.hypot(last.x - x, last.y - y) > .3 ? requestAnimationFrame(draw) : 0
    }
    const move = (event: PointerEvent) => {
      const target = event.target
      if (!media.matches || event.pointerType !== 'mouse' || !(target instanceof Element) || target.closest('input,textarea,select,[data-native-cursor]')) {
        hide()
        return
      }
      x = event.clientX
      y = event.clientY
      if (!root.hasAttribute('data-cursor')) {
        points.forEach((p) => { p.x = x; p.y = y })
        root.dataset.cursor = ''
      }
      el.dataset.grow = String(!!target.closest('a, button, [role="button"]'))
      if (!frame) draw()
    }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('blur', hide)
    document.addEventListener('pointerleave', hide)
    media.addEventListener('change', hide)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('blur', hide)
      document.removeEventListener('pointerleave', hide)
      media.removeEventListener('change', hide)
      hide()
    }
  }, [])

  return <div className="cursor-effect" ref={cursor} aria-hidden="true"><i /><i /><i /><Star /></div>
}
