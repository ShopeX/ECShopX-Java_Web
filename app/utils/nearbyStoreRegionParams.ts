const MUNICIPALITIES = new Set(['北京市', '天津市', '上海市', '重庆市'])

/** 附近门店 /wxapp/distributor/list 省市区参数（对齐小程序 nearby-list） */
export function normalizeNearbyStoreRegionParams(
  province: string,
  city: string,
  area: string
): { province?: string; city?: string; area?: string } {
  let provinceLabel = province.trim()
  let cityLabel = city.trim()
  const areaLabel = area.trim()

  if (provinceLabel && !cityLabel && MUNICIPALITIES.has(provinceLabel)) {
    cityLabel = provinceLabel
    provinceLabel = ''
  }

  if (provinceLabel && cityLabel && provinceLabel === cityLabel && MUNICIPALITIES.has(provinceLabel)) {
    provinceLabel = ''
  }

  return {
    ...(provinceLabel ? { province: provinceLabel } : {}),
    ...(cityLabel ? { city: cityLabel } : {}),
    ...(areaLabel ? { area: areaLabel } : {}),
  }
}