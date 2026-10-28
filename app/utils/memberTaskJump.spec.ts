import { describe, expect, it } from 'vitest'
import { resolveMemberTaskGoAction } from './memberTaskJump'

const localePath = (path: string) => `/zh-CN${path}`

describe('resolveMemberTaskGoAction', () => {
  it('navigates goods, categories, activity and custom page', () => {
    expect(
      resolveMemberTaskGoAction({ linkPage: 'goods', id: '1001' }, localePath)
    ).toEqual({ type: 'navigate', href: '/zh-CN/products/1001' })
    expect(
      resolveMemberTaskGoAction(
        '{"linkPage":"sale_category","id":"12"}',
        localePath
      )
    ).toEqual({
      type: 'navigate',
      href: '/zh-CN/collections/12?link_type=sale_category',
    })
    expect(
      resolveMemberTaskGoAction({ linkPage: 'category', id: '34' }, localePath)
    ).toEqual({
      type: 'navigate',
      href: '/zh-CN/collections/34?link_type=category',
    })
    expect(
      resolveMemberTaskGoAction({ linkPage: 'regactivity', id: '56' }, localePath)
    ).toEqual({ type: 'navigate', href: '/zh-CN/registration/56' })
    expect(
      resolveMemberTaskGoAction({ linkPage: 'custom_page', id: '9' }, localePath)
    ).toEqual({ type: 'navigate', href: '/zh-CN/custom/9' })
  })

  it('navigates sign-in and registration list pages', () => {
    expect(
      resolveMemberTaskGoAction({ linkPage: 'link', id: 'membersSign' }, localePath)
    ).toEqual({ type: 'navigate', href: '/zh-CN/account/sign-in' })
    expect(
      resolveMemberTaskGoAction({ linkPage: 'link', id: 'memberSign' }, localePath)
    ).toEqual({ type: 'navigate', href: '/zh-CN/account/sign-in' })
    expect(
      resolveMemberTaskGoAction({ linkPage: 'link', id: 'registActivity' }, localePath)
    ).toEqual({ type: 'navigate', href: '/zh-CN/account/activity-booking' })
  })

  it('navigates recharge to the balance page and copies mini-program paths', () => {
    expect(
      resolveMemberTaskGoAction('{"linkPage":"link","id":"recharge"}', localePath)
    ).toEqual({ type: 'navigate', href: '/zh-CN/account/balance' })
    expect(resolveMemberTaskGoAction({ linkPage: 'recharge' }, localePath)).toEqual({
      type: 'navigate',
      href: '/zh-CN/account/balance',
    })
    expect(resolveMemberTaskGoAction('/pages/item/espier-detail?id=1', localePath)).toEqual({
      type: 'copy',
      text: '/pages/item/espier-detail?id=1',
    })
  })

  it('navigates an already-web path and returns null for empty config', () => {
    expect(resolveMemberTaskGoAction('/products/8', localePath)).toEqual({
      type: 'navigate',
      href: '/zh-CN/products/8',
    })
    expect(resolveMemberTaskGoAction('  ', localePath)).toBeNull()
    expect(resolveMemberTaskGoAction(null, localePath)).toBeNull()
  })
})