import { useLayoutEffect, useRef } from 'react'
import type { DependencyList, RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

let registered = false

export function ensureGsap() {
  if (registered) return
  gsap.registerPlugin(ScrollTrigger)
  registered = true
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Runs a GSAP setup function scoped to a container and reverts all tweens /
 * ScrollTriggers on cleanup. Skips all motion when the visitor prefers
 * reduced motion, leaving content fully visible.
 */
export function useGsap<T extends HTMLElement = HTMLDivElement>(
  setup: (scope: T) => void,
  deps: DependencyList = [],
  externalRef?: RefObject<T>,
): RefObject<T> {
  const localRef = useRef<T>(null)
  const ref = externalRef ?? localRef

  useLayoutEffect(() => {
    const scope = ref.current
    if (!scope || prefersReducedMotion()) return
    ensureGsap()
    const ctx = gsap.context(() => setup(scope), scope)
    // Layout can shift as fonts/images settle; refresh trigger positions.
    const refreshA = window.setTimeout(() => ScrollTrigger.refresh(), 300)
    const refreshB = window.setTimeout(() => ScrollTrigger.refresh(), 1200)
    return () => {
      window.clearTimeout(refreshA)
      window.clearTimeout(refreshB)
      ctx.revert()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return ref
}

export { gsap, ScrollTrigger }
