import type {
  IItemPresaleApi,
  IProductPresaleView,
  PresaleMode,
  PresalePayPhase,
} from '~/types/api/presale'
import type { IMarketingTag } from '~/utils/promotionTags'
import { findMatchedSpecItem } from '~/utils/productSku'
import type { ProductSkuData } from '~/utils/productSku'

function toBool(value: unknown): boolean {
  if (value === true || value === 1 || value === '1') return true
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase()
    return normalized === 'true' || normalized === 'yes'
  }
  return false
}

/** 与小程序一致：仅 false / 0 / '0' 视为不可退，缺省可退 */
function resolveDepositRefundable(value: unknown): boolean {
  if (value === false || value === 0 || value === '0') return false
  return true
}

function toNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null
  const num = Number(value)
  return Number.isFinite(num) ? num : null
}

function toTimestamp(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null
  if (typeof value === 'number') {
    return value > 1e12 ? value : value * 1000
  }
  const text = String(value).trim()
  if (!text) return null
  const asNum = Number(text)
  if (Number.isFinite(asNum)) {
    return asNum > 1e12 ? asNum : asNum * 1000
  }
  const parsed = Date.parse(text)
  return Number.isFinite(parsed) ? parsed : null
}

export function normalizePresaleMode(raw: unknown): PresaleMode | null {
  const text = raw != null ? String(raw).trim().toLowerCase() : ''
  if (text === 'deposit') return 'deposit'
  if (text === 'full') return 'full'
  return null
}

const PRESALE_TAG_TYPES = new Set(['presale_deposit', 'presale_full'])

/** 列表/挂件：是否按预售商品处理（对齐 vshop presaleFlag） */
export function isPresaleListItem(payload: unknown): boolean {
  if (!payload || typeof payload !== 'object') return false
  const record = payload as Record<string, unknown>
  return isPresaleItemActive(extractItemPresale(payload)) || toBool(record.is_presale)
}

/** 商品/购物车传的是 payload.presale；订单行也可能是平铺的 is_presale / presale_type */
function resolvePresaleModeForTag(payload: unknown): PresaleMode | null {
  if (!isPresaleListItem(payload)) return null
  const record = payload as Record<string, unknown>
  const presale = extractItemPresale(payload)
  return normalizePresaleMode(presale?.presale_type ?? record.presale_type)
}

function readListStockValue(value: unknown): number | undefined {
  if (value == null || value === '') return undefined
  const num = Number(value)
  if (!Number.isFinite(num)) return undefined
  return Math.max(0, Math.floor(num))
}

/**
 * 列表/batch/挂件库存：普通商品读 store；预售读 presale.presale_stock_total（不读 store）
 * 对齐 vshop pickListStore
 */
export function resolveListProductStock(payload: unknown): number | undefined {
  if (!payload || typeof payload !== 'object') return undefined
  const record = payload as Record<string, unknown>

  if (!isPresaleListItem(payload)) {
    return readListStockValue(record.store ?? record.goods_store ?? record.stock)
  }

  const total = extractItemPresale(payload)?.presale_stock_total
  const parsed = readListStockValue(total)
  return parsed ?? 0
}

/** 商详/列表营销标签：定金预售 / 全款预售（PRD §3.2，排在满减等活动标签前） */
export function mapPresaleMarketingTag(payload: unknown): IMarketingTag | null {
  const mode = resolvePresaleModeForTag(payload)
  if (!mode) return null

  if (mode === 'deposit') {
    return {
      type: 'presale_deposit',
      textKey: 'ecx10653.tagDeposit',
      /** 黑底白字无边框 */
      variant: 'solid',
    }
  }

  return {
    type: 'presale_full',
    textKey: 'ecx10653.tagFull',
    /** 黑底白字无边框 */
    variant: 'solid',
  }
}

export function prependPresaleMarketingTag(
  tags: IMarketingTag[],
  payload: unknown
): IMarketingTag[] {
  const presaleTag = mapPresaleMarketingTag(payload)
  if (!presaleTag) return tags
  if (tags.some((tag) => PRESALE_TAG_TYPES.has(tag.type))) return tags
  return [presaleTag, ...tags]
}

/** 仅读取商品上的 `presale` 对象 */
export function extractItemPresale(payload: unknown): IItemPresaleApi | null {
  if (!payload || typeof payload !== 'object') return null
  const presale = (payload as Record<string, unknown>).presale
  if (!presale || typeof presale !== 'object' || Array.isArray(presale)) {
    return null
  }
  return presale as IItemPresaleApi
}

/** 用户端：是否按预售商品展示（以 is_presale 为准） */
export function isPresaleItemActive(presale: IItemPresaleApi | null | undefined): boolean {
  if (!presale) return false
  return toBool(presale.is_presale)
}

function isSingleSpecProduct(data: ProductSkuData | null | undefined): boolean {
  if (!data) return true
  return Number(data.nospec) === 1 || !data.spec_items?.length
}

export function resolvePresalePayPhase(
  payStartAt: number | null,
  payEndAt: number | null,
  nowMs: number = Date.now()
): PresalePayPhase {
  if (payStartAt != null && nowMs < payStartAt) return 'not_started'
  if (payEndAt != null && nowMs > payEndAt) return 'ended'
  return 'active'
}

function readPresaleStock(source: Record<string, unknown> | undefined): number | null {
  if (!source) return null
  const value = toNumber(source.presale_stock)
  if (value == null) return null
  return Math.max(0, Math.floor(value))
}

/**
 * 预售库存：单规格读 presale.presale_stock；多规格读当前 SKU 的 presale_stock
 */
export function resolvePresaleStockForSku(
  data: ProductSkuData | null | undefined,
  specIdString: string,
  presale?: IItemPresaleApi | null
): number | null {
  if (!presale) return null

  if (isSingleSpecProduct(data)) {
    return readPresaleStock(presale as unknown as Record<string, unknown>)
  }

  if (!data?.spec_items?.length || specIdString === 'default') {
    return null
  }

  const matched = findMatchedSpecItem(data.spec_items, specIdString)
  if (!matched) return null

  return readPresaleStock(matched as Record<string, unknown>)
}

function readPresaleDepositFeeCents(source: Record<string, unknown> | undefined): number | null {
  if (!source) return null
  const value = toNumber(source.presale_deposit_fee)
  if (value == null) return null
  return Math.max(0, Math.floor(value))
}

/**
 * 定金金额：单规格读 presale.presale_deposit_fee；多规格读当前 SKU 的 presale_deposit_fee
 */
export function resolvePresaleDepositFeeForSku(
  data: ProductSkuData | null | undefined,
  specIdString: string,
  presale?: IItemPresaleApi | null
): number | null {
  if (!presale) return null

  if (isSingleSpecProduct(data)) {
    return readPresaleDepositFeeCents(presale as unknown as Record<string, unknown>)
  }

  if (!data?.spec_items?.length || specIdString === 'default') {
    return null
  }

  const matched = findMatchedSpecItem(data.spec_items, specIdString)
  if (!matched) return null

  return readPresaleDepositFeeCents(matched as Record<string, unknown>)
}

function resolveDeliveryText(presale: IItemPresaleApi, locale: string): string {
  if (presale.ship_rule === 'specified_date' && presale.ship_date != null) {
    const ms = toTimestamp(presale.ship_date)
    if (ms != null) {
      return formatPresaleShipDate(ms, locale)
    }
  }
  return ''
}

export function resolveProductPresaleView(
  payload: unknown,
  specIdString: string,
  nowMs: number = Date.now()
): IProductPresaleView {
  const empty: IProductPresaleView = {
    isPresale: false,
    mode: 'deposit',
    payPhase: 'active',
    depositAmountCents: 0,
    presaleStock: null,
    payStartAt: null,
    payEndAt: null,
    balanceStartAt: null,
    balanceEndAt: null,
    deliveryText: '',
    ruleContent: '',
    depositRefundable: true,
    showDepositNonRefundableNote: false,
  }

  const presale = extractItemPresale(payload)
  if (!presale || !isPresaleItemActive(presale)) return empty

  const mode = normalizePresaleMode(presale.presale_type)
  if (!mode) return empty

  const payStartAt = toTimestamp(presale.deposit_start)
  const payEndAt = toTimestamp(presale.deposit_end)
  let payPhase = resolvePresalePayPhase(payStartAt, payEndAt, nowMs)
  if (presale.end_status && presale.end_status !== 'running') {
    payPhase = 'ended'
  }

  const depositAmountCents =
    resolvePresaleDepositFeeForSku(payload as ProductSkuData, specIdString, presale) ?? 0
  const presaleStock = resolvePresaleStockForSku(
    payload as ProductSkuData,
    specIdString,
    presale
  )

  const locale = 'zh-CN'
  const deliveryText = resolveDeliveryText(presale, locale)
  const ruleContent = String(presale.rule_content ?? '').trim()
  const depositRefundable = resolveDepositRefundable(presale.deposit_refundable)

  return {
    isPresale: true,
    mode,
    payPhase,
    depositAmountCents,
    presaleStock,
    payStartAt,
    payEndAt,
    balanceStartAt: toTimestamp(presale.tail_start),
    balanceEndAt: toTimestamp(presale.tail_end),
    deliveryText,
    ruleContent,
    depositRefundable,
    showDepositNonRefundableNote: mode === 'deposit' && !depositRefundable,
  }
}

export function formatPresaleDateTime(
  timestampMs: number | null,
  locale: string = 'zh-CN'
): string {
  if (timestampMs == null) return ''
  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date(timestampMs))
  } catch {
    return new Date(timestampMs).toLocaleString()
  }
}

/** 预计发货日（年月日，用于 ship_date） */
export function formatPresaleShipDate(
  timestampMs: number | null,
  locale: string = 'zh-CN'
): string {
  if (timestampMs == null) return ''
  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(timestampMs))
  } catch {
    return new Date(timestampMs).toLocaleDateString()
  }
}

export function formatPresaleRange(
  startMs: number | null,
  endMs: number | null,
  locale: string = 'zh-CN'
): string {
  const start = formatPresaleDateTime(startMs, locale)
  const end = formatPresaleDateTime(endMs, locale)
  if (start && end) return `${start} ～ ${end}`
  return start || end
}
