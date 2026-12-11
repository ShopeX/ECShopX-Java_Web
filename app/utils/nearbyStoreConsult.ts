import type { INearbyStoreItem } from '~/infrastructure/http/clients'

/** 附近门店联系导购开关：0 关闭，1 门店码，2 导购码（对齐小程序 nearby-list） */
export type NearbyStoreConsultMode = '1' | '2'

export function resolveNearbyStoreConsultMode(
  store: Pick<INearbyStoreItem, 'show_salesperson'>
): NearbyStoreConsultMode | null {
  const raw = store.show_salesperson
  if (raw === undefined || raw === null || raw === '') return null

  const mode = String(raw).trim()
  if (mode === '1' || mode === '2') return mode
  return null
}

export function resolveNearbyStoreConsultQrcodeUrl(
  store: Pick<INearbyStoreItem, 'fixed_salesperson_qrcode_url' | 'work_qrcode'>
): string {
  const fixed = String(store.fixed_salesperson_qrcode_url || '').trim()
  const work = String(store.work_qrcode || '').trim()
  return fixed || work
}

/** 仅在后端开关为 1/2 且存在可展示二维码时显示「联系导购」 */
export function canShowNearbyStoreConsult(store: INearbyStoreItem): boolean {
  return (
    resolveNearbyStoreConsultMode(store) !== null &&
    Boolean(resolveNearbyStoreConsultQrcodeUrl(store))
  )
}