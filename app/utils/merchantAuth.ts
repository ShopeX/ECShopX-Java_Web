const MERCHANT_TOKEN_KEY = 'merchant_settlement_token'

/** 商家入驻 JWT，与站点会员 token 分开缓存 */
export function getMerchantSessionToken(): string {
  if (!import.meta.client) return ''
  try {
    return sessionStorage.getItem(MERCHANT_TOKEN_KEY) || ''
  } catch {
    return ''
  }
}

export function setMerchantSessionToken(token: string) {
  if (!import.meta.client) return
  try {
    if (token) sessionStorage.setItem(MERCHANT_TOKEN_KEY, token)
    else sessionStorage.removeItem(MERCHANT_TOKEN_KEY)
  } catch {
    // ignore
  }
}

export function clearMerchantSessionToken() {
  setMerchantSessionToken('')
}
