'use client'

import type { ComponentProps, PointerEvent, ReactNode } from 'react'
import Link from 'next/link'
import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type Appearance = { children: ReactNode; tone?: 'jade' | 'light'; className?: string }
type GlassButtonProps = Appearance & (
  | ({ href: string } & Omit<ComponentProps<'a'>, 'className'>)
  | ({ href?: never } & Omit<ComponentProps<typeof Button>, 'className' | 'children'>)
)

const allowsMotion = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches

function magnetize(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse' || !allowsMotion()) return
  const { left, top, width, height } = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--pull-x', `${(e.clientX - left - width / 2) * 0.055}px`)
  e.currentTarget.style.setProperty('--pull-y', `${(e.clientY - top - height / 2) * 0.09}px`)
}

function reset(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.removeProperty('--pull-x')
  e.currentTarget.style.removeProperty('--pull-y')
}

function ripple(e: PointerEvent<HTMLElement>) {
  if (!allowsMotion()) return
  const el = e.currentTarget
  const { left, top, width } = el.getBoundingClientRect()
  const wave = document.createElement('span')
  wave.className = 'glass-ripple'
  wave.style.left = `${e.clientX - left}px`
  wave.style.top = `${e.clientY - top}px`
  wave.style.width = `${width * 2}px`
  el.appendChild(wave)
  wave.addEventListener('animationend', () => wave.remove(), { once: true })
}

export function GlassButton({ children, tone = 'jade', className, ...props }: GlassButtonProps) {
  const style = cn('glass-button', `glass-${tone}`, className)
  const events = { onPointerMove: magnetize, onPointerLeave: reset, onPointerDown: ripple }
  const content = <span className="glass-content">{children}</span>
  if (props.href !== undefined) {
    const { href, ...linkProps } = props
    const cls = cn(buttonVariants({ variant: 'ghost' }), style)
    if (href.startsWith('#')) return <a {...events} {...linkProps} className={cls} href={href}>{content}</a>
    return <Link {...events} {...linkProps} className={cls} href={href}>{content}</Link>
  }
  return <Button variant="ghost" className={style} {...events} {...props}>{content}</Button>
}
