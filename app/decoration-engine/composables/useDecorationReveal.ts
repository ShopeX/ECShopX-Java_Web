import { useIntersectionObserver } from '@vueuse/core'

/**
 * Scroll-into-view reveal for decoration sections.
 * Bind rootRef on the section element and toggle `is-inview` with `isRevealed`.
 * SSR / above-the-fold stay visible; below-fold wait for intersection.
 */
export function useDecorationReveal(options?: {
  threshold?: number
  rootMargin?: string
  /** 页脚等贴底区块：不做「先隐藏再等滚动」，避免 Observer 不触发导致长期 opacity:0 */
  alwaysVisible?: boolean
}) {
  // SSR: visible by default to avoid blank first paint
  const rootRef = ref<HTMLElement | null>(null)
  const isRevealed = ref(true)

  onMounted(() => {
    if (!import.meta.client) return

    if (options?.alwaysVisible) {
      isRevealed.value = true
      return
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches

    if (prefersReduced) {
      isRevealed.value = true
      return
    }

    const el = rootRef.value
    if (!el) return

    const rect = el.getBoundingClientRect()
    const viewportH = window.innerHeight || 0
    const alreadyVisible = rect.top < viewportH * 0.92 && rect.bottom > 0

    if (alreadyVisible) {
      isRevealed.value = true
      return
    }

    // Below the fold: hide then reveal on scroll
    isRevealed.value = false

    const { stop } = useIntersectionObserver(
      rootRef,
      ([entry]) => {
        if (!entry?.isIntersecting) return
        isRevealed.value = true
        stop()
      },
      {
        threshold: options?.threshold ?? 0.14,
        rootMargin: options?.rootMargin ?? '0px 0px -8% 0px',
      }
    )
  })

  return {
    rootRef,
    isRevealed,
  }
}
