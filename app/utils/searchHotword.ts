/**
 * 搜索热词：条数取舍 + 点击跳转（ECX-11417）
 */

import { resolveMemberTaskGoAction } from '~/utils/memberTaskJump'

export interface SearchHotwordItem {
  id: number
  content: string
  type?: string
  text_color?: string | null
  background_color?: string | null
  icon_url?: string | null
  image_url?: string | null
  jump_page?: string | null
}

export type HotwordClickAction =
  | { type: 'navigate'; href: string }
  | { type: 'search'; keyword: string }

/** 最多展示 8 个，两行裁切交给 UI */
export function limitSearchHotwords(list: SearchHotwordItem[]): SearchHotwordItem[] {
  return Array.isArray(list) ? list.slice(0, 8) : []
}

export function resolveHotwordClickAction(
  item: Pick<SearchHotwordItem, 'content' | 'jump_page'>,
  localePath: (path: string) => string
): HotwordClickAction {
  const keyword = String(item.content ?? '').trim()
  if (item.jump_page) {
    const action = resolveMemberTaskGoAction(item.jump_page, localePath)
    if (action?.type === 'navigate' && action.href) {
      return { type: 'navigate', href: action.href }
    }
  }
  return { type: 'search', keyword }
}
