import { describe, expect, it } from 'vitest'
import {
  formatSelectedCategoryLabels,
  isLevel2FullySelected,
  isLevel3Selected,
  normalizeMerchantCategoryTree,
  selectionsForLevel2Node,
  toggleLevel2Selection,
  toggleLevel3Selection,
} from './merchantMainCategory'

describe('merchantMainCategory cascader', () => {
  const tree = normalizeMerchantCategoryTree([
    {
      category_id: 1,
      category_name: '一级',
      category_level: 1,
      children: [
        {
          category_id: 2,
          category_name: '二级A',
          category_level: 2,
          children: [
            { category_id: 3, category_name: '三级A1', category_level: 3 },
            { category_id: 5, category_name: '三级A2', category_level: 3 },
          ],
        },
        { category_id: 4, category_name: '二级B', category_level: 2 },
      ],
    },
  ])

  const level2WithChildren = tree[0]!.children![0]!
  const level2Leaf = tree[0]!.children![1]!

  it('selecting level2 with children defaults to all level3', () => {
    expect(selectionsForLevel2Node(level2WithChildren)).toEqual([
      { category_id: 3, level: 3, name: '三级A1', parent_id: 2 },
      { category_id: 5, level: 3, name: '三级A2', parent_id: 2 },
    ])
    const selected = toggleLevel2Selection([], level2WithChildren)
    expect(isLevel2FullySelected(selected, level2WithChildren)).toBe(true)
    expect(isLevel3Selected(selected, level2WithChildren.children![0]!)).toBe(true)
  })

  it('selecting level2 without children stores level2 itself', () => {
    const selected = toggleLevel2Selection([], level2Leaf)
    expect(selected).toEqual([
      { category_id: 4, level: 2, name: '二级B', parent_id: 1 },
    ])
  })

  it('can toggle single level3 and format labels', () => {
    let selected = toggleLevel3Selection([], level2WithChildren.children![0]!)
    expect(selected).toHaveLength(1)
    selected = toggleLevel2Selection(selected, level2WithChildren)
    expect(selected).toHaveLength(2)
    expect(formatSelectedCategoryLabels(selected, tree)).toContain('一级 / 二级A / 三级A1')
  })
})
