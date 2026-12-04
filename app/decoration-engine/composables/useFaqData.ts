import type { MaybeRefOrGetter } from 'vue'
import { toValue } from 'vue'
import { FAQ_API_PATH, FAQ_PAGE_SIZE, normalizeFaqList, type FaqEntry } from '~/decoration-engine/utils/faqContent'

/**
 * 拉取问答接口。接口未上线时静默失败并返回空列表，
 * 由 `resolveFaqEntries` 回退到装修编辑器里配置的条目。
 */
export function useFaqData(options: {
  sectionId: string
  enabled: MaybeRefOrGetter<boolean>
}) {
  const nuxtApp = useNuxtApp()
  const enabled = computed(() => toValue(options.enabled))

  const { data, pending } = useAsyncData(
    () => `decoration-faq-${options.sectionId}`,
    async () => {
      if (!enabled.value) return null
      try {
        return await nuxtApp.$api(FAQ_API_PATH, {
          method: 'GET',
          skipAuth: true,
          query: { page: 1, page_size: FAQ_PAGE_SIZE },
        })
      } catch (error) {
        console.warn('[decoration-faq] faq api unavailable, falling back to configured items', error)
        return null
      }
    },
    {
      watch: [enabled],
      default: () => null,
    }
  )

  const entries = computed<FaqEntry[]>(() => normalizeFaqList(data.value))

  return { entries, pending }
}
