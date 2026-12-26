import { useLayoutEffect, type RefObject } from 'react'
import { squircle } from '@lirikrexhepi/liquid-glass/react'

export function useSquircle(ref: RefObject<HTMLElement | null>, radius: number) {
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    return squircle(el, radius)
  }, [ref, radius])
}
