export interface ProductSpecValue {
  spec_value_id: number
  spec_value_name: string
  spec_custom_value_name?: string
  spec_image_url?: string
}

export interface ProductSpec {
  spec_name: string
  spec_values: ProductSpecValue[]
}

export function parseProductSpecs(itemSpecDesc: unknown): ProductSpec[] {
  if (!itemSpecDesc) return []

  try {
    const specDesc =
      typeof itemSpecDesc === 'string' ? JSON.parse(itemSpecDesc) : itemSpecDesc

    if (!specDesc || typeof specDesc !== 'object') return []

    const specList = Array.isArray(specDesc) ? specDesc : Object.values(specDesc)

    return specList.filter(
      (spec: any) => spec && Array.isArray(spec.spec_values)
    ) as ProductSpec[]
  } catch {
    return []
  }
}

function normalizeSpecValueIds(ids: Array<string | number>): string {
  return ids.map(String).sort().join(',')
}

/** 按 custom_spec_id 匹配 SKU；规格值顺序与 item_spec_desc 不一致时也能命中 */
export function findMatchedSpecItem(specItems: any[], specIdString: string): any | undefined {
  if (!specItems?.length || specIdString === 'default') return undefined

  const exactMatch = specItems.find((item) => item.custom_spec_id === specIdString)
  if (exactMatch) return exactMatch

  const selectedIds = specIdString.split('-').filter(Boolean)
  if (!selectedIds.length) return undefined

  const selectedKey = normalizeSpecValueIds(selectedIds)

  return specItems.find((item) => {
    const customIds = String(item.custom_spec_id ?? '')
      .split('-')
      .filter(Boolean)

    if (customIds.length !== selectedIds.length) return false

    return normalizeSpecValueIds(customIds) === selectedKey
  })
}

export function getInitialSelectedSpecs(specs: ProductSpec[]): Record<string, number> {
  const initialSpecs: Record<string, number> = {}

  specs.forEach((spec) => {
    const firstValue = spec.spec_values?.[0]
    if (firstValue?.spec_value_id) {
      initialSpecs[spec.spec_name] = firstValue.spec_value_id
    }
  })

  return initialSpecs
}

export function buildSpecIdString(
  specs: ProductSpec[],
  selectedSpecs: Record<string, number>
): string {
  if (!specs.length) return 'default'

  const specValueIds = specs
    .map((spec) => selectedSpecs[spec.spec_name])
    .filter((value) => value !== undefined)

  return specValueIds.length > 0 ? specValueIds.join('-') : 'default'
}

export function isMultiSpecProduct(data: any): boolean {
  if (!data) return false
  if (Number(data.nospec) === 1) return false
  if (Array.isArray(data.spec_items) && data.spec_items.length > 0) return true
  return parseProductSpecs(data.item_spec_desc).length > 0
}

export function resolveSkuItemId(data: any, specIdString: string): string {
  if (!data) return ''

  if (Number(data.nospec) === 1 || !data.spec_items?.length) {
    return String(data.item_id ?? data.itemId ?? '')
  }

  const matchedSpecItem = findMatchedSpecItem(data.spec_items, specIdString)

  return String(matchedSpecItem?.item_id ?? data.item_id ?? data.itemId ?? '')
}

export function resolveProductStock(data: any, specIdString: string): number {
  if (!data) return 0

  if (Number(data.nospec) === 1 || !data.spec_items?.length) {
    return Number(data.store) || 0
  }

  const matchedSpecItem = findMatchedSpecItem(data.spec_items, specIdString)

  return Number(matchedSpecItem?.store ?? data.store) || 0
}

export function resolveProductStartNum(data: any): number {
  return Number(data?.start_num) || 0
}

export function resolveQuantityMin(data: any, specIdString: string): number {
  const productStartNum = resolveProductStartNum(data)
  if (productStartNum <= 0) return 1

  if (Number(data?.nospec) !== 1 && data?.spec_items?.length > 0) {
    const matchedSpecItem = findMatchedSpecItem(data.spec_items, specIdString)
    if (matchedSpecItem) {
      const skuStart = Number(matchedSpecItem.start_num)
      return skuStart > 0 ? skuStart : productStartNum
    }
  }

  return productStartNum
}

export function resolvePriceCents(
  data: any,
  specIdString: string,
  field: 'price' | 'market_price' | 'member_price'
): number {
  if (!data) return 0

  if (Number(data.nospec) === 1 || !data.spec_items?.length) {
    return Number(data[field]) || 0
  }

  const matchedSpecItem = findMatchedSpecItem(data.spec_items, specIdString)

  return Number(matchedSpecItem?.[field] ?? data[field]) || 0
}
