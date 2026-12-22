'use client'

import { useEffect, type CSSProperties } from 'react'
import { useGrove } from '@/lib/store'
import type { ElementName } from '@/lib/shop'
import { cn } from '@/lib/utils'

export function ElementTheme() {
  const active = useGrove(({ element, preview }) => preview ?? element ?? 'Wind')
  useEffect(() => {
    document.documentElement.dataset.element = active
  }, [active])
  return null
}

export function useElementPreview(element: ElementName) {
  const preview = useGrove((s) => s.previewElement)
  const reset = () => preview(null)
  return {
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType === 'mouse') preview(element)
    },
    onPointerLeave: reset,
    onFocus: (e: React.FocusEvent) => {
      if (e.currentTarget.matches(':focus-visible')) preview(element)
    },
    onBlur: reset,
  }
}

export function ElementIcon({ name, className }: { name: ElementName; className?: string }) {
  const style = { '--icon': `url(/images/${name.toLowerCase()}.png)` } as CSSProperties
  return <span aria-hidden="true" data-sigil={name} style={style} className={cn('sigil', className)} />
}
