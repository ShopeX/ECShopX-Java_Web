import { describe, expect, it } from 'vitest'
import { mapPromotionTags } from '~/utils/promotionTags'

describe('presale marketing tags on list items', () => {
  it('prepends deposit presale tag when presale object is present', () => {
    const tags = mapPromotionTags({
      presale: {
        presale_type: 'deposit',
        is_presale: true,
      },
      activity_type: 'limited_time_sale',
    })
    expect(tags[0]?.type).toBe('presale_deposit')
  })

  it('does not add presale tag for normal goods', () => {
    const tags = mapPromotionTags({ activity_type: 'limited_time_sale' })
    expect(tags.some((tag) => tag.type.startsWith('presale_'))).toBe(false)
  })
})
