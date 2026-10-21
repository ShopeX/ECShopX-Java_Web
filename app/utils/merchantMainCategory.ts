import type {
  IMerchantCategoryNode,
  IMerchantMainCategorySelection,
} from '~/types/api/merchant'

function readId(raw: Record<string, unknown>): number {
  const id = Number(raw.category_id ?? raw.id ?? 0)
  return Number.isFinite(id) && id > 0 ? id : 0
}

function readName(raw: Record<string, unknown>): string {
  return String(raw.category_name ?? raw.name ?? '').trim()
}

function readLevel(raw: Record<string, unknown>, fallback: number): number {
  const level = Number(raw.category_level ?? raw.level ?? fallback)
  return Number.isFinite(level) && level > 0 ? level : fallback
}

function readChildren(raw: Record<string, unknown>): unknown[] {
  if (Array.isArray(raw.children)) return raw.children
  if (Array.isArray(raw.child)) return raw.child
  return []
}

/** 将接口分类树规范为可遍历节点 */
export function normalizeMerchantCategoryTree(
  raw: unknown,
  level = 1,
  parentId = 0
): IMerchantCategoryNode[] {
  const list: unknown[] = Array.isArray(raw)
    ? raw
    : Array.isArray((raw as any)?.list)
      ? (raw as any).list
      : Array.isArray((raw as any)?.data)
        ? (raw as any).data
        : []

  return list
    .map((item) => {
      if (!item || typeof item !== 'object') return null
      const row = item as Record<string, unknown>
      const categoryId = readId(row)
      const name = readName(row)
      if (!categoryId || !name) return null
      const currentLevel = readLevel(row, level)
      const resolvedParentId = Number(row.parent_id ?? parentId) || parentId
      return {
        category_id: categoryId,
        category_name: name,
        category_level: currentLevel,
        parent_id: resolvedParentId,
        path: row.path != null ? String(row.path) : undefined,
        children: normalizeMerchantCategoryTree(readChildren(row), currentLevel + 1, categoryId),
      } satisfies IMerchantCategoryNode
    })
    .filter(Boolean) as IMerchantCategoryNode[]
}

export function selectionKey(item: Pick<IMerchantMainCategorySelection, 'category_id' | 'level'>) {
  return `${item.category_id}:${item.level}`
}

function hasSelection(
  current: IMerchantMainCategorySelection[],
  categoryId: number,
  level: 2 | 3
): boolean {
  return current.some((item) => item.category_id === categoryId && item.level === level)
}

function removeKeys(
  current: IMerchantMainCategorySelection[],
  keys: Set<string>
): IMerchantMainCategorySelection[] {
  return current.filter((item) => !keys.has(selectionKey(item)))
}

/** 选中二级：有三级则默认写入全部三级；无三级则写入二级本身 */
export function selectionsForLevel2Node(node: IMerchantCategoryNode): IMerchantMainCategorySelection[] {
  const children = (node.children || []).filter((child) => child.category_level === 3)
  if (children.length) {
    return children.map((child) => ({
      category_id: child.category_id,
      level: 3 as const,
      name: child.category_name,
      parent_id: node.category_id,
    }))
  }
  return [
    {
      category_id: node.category_id,
      level: 2,
      name: node.category_name,
      parent_id: node.parent_id,
    },
  ]
}

export function isLevel2FullySelected(
  current: IMerchantMainCategorySelection[],
  node: IMerchantCategoryNode
): boolean {
  const expected = selectionsForLevel2Node(node)
  if (!expected.length) return false
  return expected.every((item) => hasSelection(current, item.category_id, item.level))
}

export function isLevel2PartiallySelected(
  current: IMerchantMainCategorySelection[],
  node: IMerchantCategoryNode
): boolean {
  const children = (node.children || []).filter((child) => child.category_level === 3)
  if (!children.length) return false
  const selectedCount = children.filter((child) =>
    hasSelection(current, child.category_id, 3)
  ).length
  return selectedCount > 0 && selectedCount < children.length
}

export function isLevel3Selected(
  current: IMerchantMainCategorySelection[],
  node: IMerchantCategoryNode
): boolean {
  return hasSelection(current, node.category_id, 3)
}

/** 切换二级：选中则默认带上全部三级；取消则清掉对应项 */
export function toggleLevel2Selection(
  current: IMerchantMainCategorySelection[],
  node: IMerchantCategoryNode
): IMerchantMainCategorySelection[] {
  const expected = selectionsForLevel2Node(node)
  const keys = new Set(expected.map(selectionKey))
  if (isLevel2FullySelected(current, node)) {
    return removeKeys(current, keys)
  }
  const next = removeKeys(current, keys)
  return [...next, ...expected]
}

/** 切换单个三级 */
export function toggleLevel3Selection(
  current: IMerchantMainCategorySelection[],
  node: IMerchantCategoryNode
): IMerchantMainCategorySelection[] {
  const item: IMerchantMainCategorySelection = {
    category_id: node.category_id,
    level: 3,
    name: node.category_name,
    parent_id: node.parent_id,
  }
  const key = selectionKey(item)
  if (hasSelection(current, item.category_id, 3)) {
    return current.filter((row) => selectionKey(row) !== key)
  }
  return [...current, item]
}

function findNodePath(
  tree: IMerchantCategoryNode[],
  categoryId: number,
  level: number,
  ancestors: IMerchantCategoryNode[] = []
): IMerchantCategoryNode[] | null {
  for (const node of tree) {
    const path = [...ancestors, node]
    if (node.category_id === categoryId && node.category_level === level) return path
    if (node.children?.length) {
      const found = findNodePath(node.children, categoryId, level, path)
      if (found) return found
    }
  }
  return null
}

export function formatSelectedCategoryLabels(
  selection: IMerchantMainCategorySelection[],
  tree: IMerchantCategoryNode[],
  fallbackNames: string[] = []
): string {
  if (!selection.length) return fallbackNames.filter(Boolean).join('、')
  const labels = selection.map((item) => {
    if (item.name) {
      const path = findNodePath(tree, item.category_id, item.level)
      if (path?.length) return path.map((node) => node.category_name).join(' / ')
      return item.name
    }
    const path = findNodePath(tree, item.category_id, item.level)
    if (path?.length) return path.map((node) => node.category_name).join(' / ')
    return String(item.category_id)
  })
  return labels.join('、')
}
