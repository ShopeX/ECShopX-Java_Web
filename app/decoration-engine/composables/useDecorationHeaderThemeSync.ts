import { computed, ref } from 'vue'

export type DecorationHeaderThemeOverride = {
  foreground?: string
}

type ThemeOwnerState = {
  ownerId: string
  foreground: string
}

const themeOwner = ref<ThemeOwnerState | null>(null)

function normalizeColor(value: unknown) {
  return String(value || '').trim()
}

/**
 * 页面级 Header 文字色联动：同一时间只允许一个挂件占用。
 * 后到的非占用者发布会被忽略；占用者可更新/释放。
 */
export function useDecorationHeaderThemeSync() {
  const override = computed<DecorationHeaderThemeOverride | null>(() => {
    const current = themeOwner.value
    if (!current) return null
    return {
      foreground: current.foreground || undefined,
    }
  })

  function claimOrUpdateHeaderTheme(
    ownerId: string,
    theme: DecorationHeaderThemeOverride | null
  ) {
    const id = String(ownerId || '').trim()
    if (!id) return false

    if (!theme) {
      if (themeOwner.value?.ownerId === id) {
        themeOwner.value = null
      }
      return themeOwner.value === null || themeOwner.value.ownerId === id
    }

    if (themeOwner.value && themeOwner.value.ownerId !== id) {
      return false
    }

    themeOwner.value = {
      ownerId: id,
      foreground: normalizeColor(theme.foreground),
    }
    return true
  }

  function releaseHeaderTheme(ownerId: string) {
    const id = String(ownerId || '').trim()
    if (!id) return
    if (themeOwner.value?.ownerId === id) {
      themeOwner.value = null
    }
  }

  return {
    headerThemeOverride: override,
    claimOrUpdateHeaderTheme,
    releaseHeaderTheme,
  }
}
