import Link from 'next/link'
import { Sparkle } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link href="/#home" className={cn('brand font-serif', inverse && 'brand-inverse')} aria-label="Aetheria Tea home">
      <span className="brand-mark" aria-hidden="true" />
      <span>Aetheria Tea</span>
    </Link>
  )
}

export function Star({ className }: { className?: string }) {
  return <Sparkle aria-hidden="true" strokeWidth={1} fill="currentColor" className={className} />
}

export function Ornament({ className }: { className?: string }) {
  return (
    <span className={cn('ornament', className)} aria-hidden="true">
      <i />
      <Star className="side-star" />
      <span className="north-star"><Star /><Star /></span>
      <Star className="side-star" />
      <i />
    </span>
  )
}

export function SectionTitle({ id, title, description }: { id: string; title: string; description?: string }) {
  return (
    <div className="section-title flex flex-col items-center gap-3 text-center">
      <Ornament />
      <h2 id={id} className="display font-serif text-balance">{title}</h2>
      {description && <p className="max-w-xl leading-relaxed text-pretty text-muted-foreground">{description}</p>}
    </div>
  )
}
