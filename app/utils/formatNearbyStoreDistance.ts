/** 附近门店距离展示（接口多为 km 小数或已带单位文案） */
export function formatNearbyStoreDistance(distance: number | string | undefined | null): string {
  if (distance == null || distance === '') return ''

  const raw = String(distance).trim()
  if (!raw) return ''

  if (/[公里千米]|km|KM|米|m\b|M\b/.test(raw)) {
    return raw
  }

  const numeric = Number(raw)
  if (!Number.isFinite(numeric)) {
    return raw
  }

  const kilometers = numeric > 100 ? numeric / 1000 : numeric
  if (kilometers < 1) {
    const meters = Math.max(1, Math.round(kilometers * 1000))
    return `${meters}m`
  }

  const rounded =
    kilometers >= 10 ? Math.round(kilometers).toString() : kilometers.toFixed(1).replace(/\.0$/, '')
  return `${rounded}km`
}