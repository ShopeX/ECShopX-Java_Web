/** 与 vshop `AFTERSALES_COURIERS` / 后端 corp_code 一致 */
export interface AftersalesCourier {
  code: string
  name: string
}

export const AFTERSALES_COURIERS: AftersalesCourier[] = [
  { code: 'SF', name: '顺丰速运' },
  { code: 'HTKY', name: '百世快递' },
  { code: 'ZTO', name: '中通快递' },
  { code: 'STO', name: '申通快递' },
  { code: 'YTO', name: '圆通速递' },
  { code: 'YD', name: '韵达快递' },
  { code: 'YZPY', name: '邮政快递包裹' },
  { code: 'EMS', name: 'EMS' },
  { code: 'HHTT', name: '天天快递' },
  { code: 'JD', name: '京东快递' },
  { code: 'UC', name: '优速快递' },
  { code: 'DBL', name: '德邦快递' },
  { code: 'ZJS', name: '宅急送' },
  { code: 'FWX', name: '丰网速运' },
  { code: 'JTSD', name: '极兔速递' },
]

export function findCourierName(code: string | undefined): string {
  if (!code) return ''
  return AFTERSALES_COURIERS.find((item) => item.code === code)?.name ?? code
}