'use client'

import { Component, useEffect, useState, type ReactNode } from 'react'

let supported: boolean | undefined
function supportsWebGL() {
  if (supported !== undefined) return supported
  try {
    const context = document.createElement('canvas').getContext('webgl2')
    supported = Boolean(context)
    context?.getExtension('WEBGL_lose_context')?.loseContext()
    return supported
  } catch {
    return false
  }
}

export function useSceneSupport() {
  const [mode, setMode] = useState<'poster' | 'lite' | 'full'>('poster')
  useEffect(() => {
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
    if (nav.connection?.saveData || !supportsWebGL()) return
    const compact = matchMedia('(max-width: 800px), (pointer: coarse)')
    const lightweight = nav.hardwareConcurrency <= 4 || (nav.deviceMemory ?? 8) <= 4
    const refresh = () => setMode(compact.matches || lightweight ? 'lite' : 'full')
    refresh()
    compact.addEventListener('change', refresh)
    return () => compact.removeEventListener('change', refresh)
  }, [])
  return mode
}

export class SceneBoundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFail() }
  render() { return this.state.failed ? null : this.props.children }
}
