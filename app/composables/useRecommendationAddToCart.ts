import type { MaybeRefOrGetter } from 'vue'
import { readonly, ref, toValue, watch } from 'vue'
import type { ProductRecommendation } from '~/components/BCProductRecommendations/types'
import { itemApiClient } from '~/infrastructure/http/clients/ItemApiClient'
import { useAuthGuard } from '~/composables/useAuthGuard'
import { useCart } from '~/composables/useCart'
import { useToastMessage } from '~/composables/useToastMessage'
import { logger } from '~/utils/log'
import { isMultiSpecProduct, resolveQuantityMin, resolveSkuItemId } from '~/utils/productSku'
import type { ProductSkuData } from '~/utils/productSku'
import { resolveDistributorId } from '~/utils/resolveDistributorId'

export type RecommendationAddMode = 'cart' | 'checkout'

export interface RecommendationAddPayload {
  itemId: string
  num: number
  distributorId: string
}

export interface UseRecommendationAddToCartOptions {
  mode: MaybeRefOrGetter<RecommendationAddMode>
  onCheckoutAdd?: (
    product: ProductRecommendation,
    payload: RecommendationAddPayload
  ) => Promise<boolean>
}

export function useRecommendationAddToCart(options: UseRecommendationAddToCartOptions) {
  const { t } = useI18n()
  const { requireAuth } = useAuthGuard()
  const { addToCart } = useCart()
  const toast = useToastMessage()

  const addingProductId = ref<string | null>(null)
  const skuDrawerOpen = ref(false)
  const skuConfirmLoading = ref(false)
  const skuProductData = ref<ProductSkuData | null>(null)
  const pendingProduct = ref<ProductRecommendation | null>(null)

  watch(skuDrawerOpen, (open) => {
    if (!open) {
      skuProductData.value = null
      pendingProduct.value = null
    }
  })

  async function executeAdd(
    product: ProductRecommendation,
    payload: RecommendationAddPayload
  ): Promise<boolean> {
    if (toValue(options.mode) === 'checkout') {
      if (!options.onCheckoutAdd) return false
      return options.onCheckoutAdd(product, payload)
    }

    const result = await addToCart({
      item_id: payload.itemId,
      num: payload.num,
      distributor_id: payload.distributorId,
      cart_type: 'cart',
      shop_type: 'distributor',
    })

    return result.success
  }

  async function handleRecommendationAdd(product: ProductRecommendation) {
    if (addingProductId.value || skuConfirmLoading.value) {
      return
    }

    await requireAuth(
      async () => {
        addingProductId.value = product.id

        try {
          const data = await itemApiClient.getItemDetail({ id: product.id })

          if (isMultiSpecProduct(data)) {
            pendingProduct.value = product
            skuProductData.value = data
            skuDrawerOpen.value = true
            return
          }

          const specIdString = 'default'
          await executeAdd(product, {
            itemId: resolveSkuItemId(data, specIdString) || product.id,
            num: resolveQuantityMin(data, specIdString),
            distributorId: resolveDistributorId(
              data?.distributor_id ?? product.distributorId
            ),
          })
        } catch (error) {
          logger.warn('[recommendation-add-to-cart] load product failed', error)
          toast.show(t('c23b194b.addFailed'))
        } finally {
          addingProductId.value = null
        }
      },
      {
        redirectAfterLogin: true,
      }
    )
  }

  async function handleSkuConfirm(payload: RecommendationAddPayload) {
    if (!pendingProduct.value || skuConfirmLoading.value) {
      return
    }

    skuConfirmLoading.value = true

    try {
      const success = await executeAdd(pendingProduct.value, payload)
      if (success) {
        skuDrawerOpen.value = false
      }
    } finally {
      skuConfirmLoading.value = false
      addingProductId.value = null
    }
  }

  return {
    addingProductId: readonly(addingProductId),
    skuDrawerOpen,
    skuConfirmLoading: readonly(skuConfirmLoading),
    skuProductData,
    handleRecommendationAdd,
    handleSkuConfirm,
  }
}
