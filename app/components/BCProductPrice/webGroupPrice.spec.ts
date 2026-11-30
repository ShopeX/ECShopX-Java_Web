import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { parse } from '@vue/compiler-sfc'
import { compile } from '@vue/compiler-dom'
import * as Vue from 'vue'
import { renderToString } from 'vue/server-renderer'
import { transpileModule, ScriptTarget } from 'typescript'

// Render the production templates with stale group fields still in the input.
async function renderTemplate(relativePath: string, context: Record<string, unknown>) {
  const { descriptor } = parse(readFileSync(new URL(relativePath, import.meta.url), 'utf8'))
  const { code } = compile(descriptor.template!.content, {
    mode: 'function', expressionPlugins: ['typescript'],
  })
  const javascript = transpileModule(code, { compilerOptions: { target: ScriptTarget.ES2022 } })
  const render = new Function('Vue', javascript.outputText)(Vue)
  const app = Vue.createSSRApp({ render, setup: () => context })
  app.component('NuxtLink', Vue.defineComponent({ setup: (_, { slots }) => () => slots.default?.() }))
  app.component('BCProductMarketingTags', { render: () => null })
  app.component('ECDrawer', Vue.defineComponent({ setup: (_, { slots }) => () => slots.default?.() }))
  for (const name of ['BCProductSpecSelector', 'QuantityStepper', 'UIcon']) {
    app.component(name, { render: () => null })
  }
  return renderToString(app)
}

describe('WEB price templates ignore group prices (ECX-11524)', () => {
  it.each([false, true])('keeps normal/member price; member=%s', async (hasMemberPrice) => {
    const html = await renderTemplate('./BCProductPrice.vue', {
      variant: 'detail', primaryPriceClass: '', memberSecondaryPriceClass: '',
      marketPriceClass: '', depositPriceClass: '', saleMarketLayout: 'inline',
      groupPriceCents: 12345, salePriceCents: 1000, memberPriceCents: 800,
      marketPriceCents: 1200, hasMemberPrice, showNonMemberPrice: true,
      showMarketPrice: true, showPresaleDeposit: false, depositAmountCents: 0,
      t: (key: string) => key, formatMoneyFen: (price: number) => `price:${price}`,
    })
    expect(html).not.toContain('12345')
    expect(html).not.toContain('productPrice.groupPrice')
    expect(html).toContain(hasMemberPrice ? 'price:800' : 'price:1000')
  })

  it('keeps recommendation sale price without a second group price', async () => {
    const html = await renderTemplate('../BCProductRecommendations/BCProductRecommendationCard.vue', {
      product: { id: '6784', name: 'Product', image: '', price: 10, groupPrice: 12345 },
      compact: false, showAddToCart: false, loading: false,
      displayPrice: 10, originalPrice: 12, showOriginalPrice: true,
      formatPrice: (price: number) => price.toFixed(2), t: (key: string) => key,
    })
    expect(html).not.toContain('12345')
    expect(html).not.toContain('productPrice.groupPrice')
    expect(html).toContain('10.00')
    expect(html).toContain('12.00')
  })

  it.each([false, true])('keeps SKU drawer prices; member=%s', async (hasMemberPrice) => {
    const html = await renderTemplate('../BCProductSkuDrawer/BCProductSkuDrawer.vue', {
      modelValue: true, loading: false, productData: { activity_type: 'group', act_price: 12345 },
      productTitle: 'Product', marketingTags: [], isFavorite: false, favoriteIconName: '',
      groupPriceCents: 12345, salePriceCents: 1000, memberPriceCents: 800, marketPriceCents: 1200,
      hasMemberPrice, showNonMemberPrice: true, showMarketPrice: true, showStartNum: false,
      specs: [], selectedSpecs: {}, quantity: 1, quantityMin: 1, quantityMax: 5,
      confirmLoading: false, canConfirm: true, confirmButtonText: 'Add',
      t: (key: string) => key, formatDisplayFromFen: (price: number) => `price:${price}`,
      closeDrawer() {}, toggleFavorite() {}, selectSpecValue() {}, decreaseQuantity() {},
      increaseQuantity() {}, handleConfirm() {}, emit() {},
    })
    expect(html).not.toContain('12345')
    expect(html).not.toContain('productPrice.groupPrice')
    expect(html).toContain(hasMemberPrice ? 'price:800' : 'price:1000')
  })
})
