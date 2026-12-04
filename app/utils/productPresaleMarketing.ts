import type { IMarketingTag } from '~/utils/promotionTags'
import type { PresaleMode } from '~/types/api/presale'

export function appendPresaleMarketingTags(
  tags: IMarketingTag[],
  options: { isPresale: boolean; mode: PresaleMode }
): IMarketingTag[] {
  if (!options.isPresale) return tags

  const presaleTag: IMarketingTag = {
    type: options.mode === 'deposit' ? 'presale_deposit' : 'presale_full',
    textKey:
      options.mode === 'deposit' ? 'ecx10653.tagDeposit' : 'ecx10653.tagFull',
    variant: 'solid',
  }

  const exists = tags.some(
    (tag) => tag.type === 'presale_deposit' || tag.type === 'presale_full'
  )
  if (exists) return tags

  return [presaleTag, ...tags]
}
