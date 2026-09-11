<template>
  <ECDrawer
    :model-value="modelValue"
    panel-class="max-w-[432px]"
    @update:model-value="emit('update:modelValue', $event)"
    @close="emit('close')"
  >
    <div class="flex h-full flex-col bg-white">
      <div class="flex items-center justify-between border-b border-[#e5e7eb] px-6 py-4">
        <h2 class="text-base font-medium leading-6 text-[#191a1d]">
          {{ t('c23b194b.selectSpec') }}
        </h2>
        <button
          type="button"
          class="flex h-8 w-8 items-center justify-center text-[#191a1d]"
          :aria-label="t('c23b194b.closeSpec')"
          @click="closeDrawer"
        >
          <UIcon name="i-heroicons-x-mark" class="h-5 w-5" />
        </button>
      </div>

      <div v-if="loading" class="flex flex-1 items-center justify-center px-6 py-12">
        <UIcon name="i-heroicons-arrow-path" class="h-6 w-6 animate-spin text-[#4a5565]" />
      </div>

      <template v-else-if="productData">
        <div class="flex-1 overflow-y-auto px-6 py-6">
          <BCProductMarketingTags v-if="marketingTags.length" :tags="marketingTags" class="mb-4" />

          <div class="mb-6 flex items-start justify-between gap-4">
            <h3 class="min-w-0 flex-1 text-base font-medium leading-6 text-[#191a1d]">
              {{ productTitle }}
            </h3>
            <button
              type="button"
              class="flex h-6 w-6 shrink-0 items-center justify-center"
              :aria-pressed="isFavorite"
              :aria-label="t('79fdede9.ae336c')"
              @click="toggleFavorite"
            >
              <UIcon
                :name="favoriteIconName"
                class="h-6 w-6"
                :class="isFavorite ? 'text-[#e11d48]' : 'text-[#191a1d]'"
              />
            </button>
          </div>

          <div class="mb-8 flex items-center gap-2">
            <p class="text-xl font-medium leading-7 text-[#191a1d]">
              {{ formatDisplayFromFen(finalPriceCents) }}
            </p>
            <p v-if="showMarketPrice" class="text-sm leading-5 text-[#8f99aa] line-through">
              {{ formatDisplayFromFen(marketPriceCents) }}
            </p>
          </div>

          <div v-if="specs.length" class="flex flex-col gap-6">
            <div
              v-for="(spec, specIndex) in specs"
              :key="spec.spec_name"
              class="flex flex-col gap-4"
            >
              <h4 class="text-sm font-normal leading-5 text-[#4a5565]">
                {{ spec.spec_name }}
              </h4>

              <div
                v-if="spec.spec_values.some((value) => value.spec_image_url)"
                class="flex flex-wrap gap-2"
              >
                <button
                  v-for="specValue in spec.spec_values"
                  :key="specValue.spec_value_id"
                  type="button"
                  class="overflow-hidden border transition-all"
                  :class="[
                    specValue.spec_image_url
                      ? 'h-20 w-20'
                      : 'flex min-h-[38px] min-w-[80px] items-center justify-center px-3 py-2 text-sm leading-5 text-[#191a1d]',
                    isSpecValueSelected(spec.spec_name, specValue.spec_value_id)
                      ? 'border-[#191a1d]'
                      : 'border-transparent',
                  ]"
                  @click="selectSpecValue(spec.spec_name, specValue.spec_value_id)"
                >
                  <img
                    v-if="specValue.spec_image_url"
                    :src="specValue.spec_image_url"
                    :alt="specValue.spec_value_name"
                    class="h-full w-full object-contain"
                  />
                  <span v-else>
                    {{ specValue.spec_custom_value_name || specValue.spec_value_name }}
                  </span>
                </button>
              </div>

              <div v-else class="grid grid-cols-2 border-l border-t border-[#e5e7eb]">
                <button
                  v-for="specValue in spec.spec_values"
                  :key="specValue.spec_value_id"
                  type="button"
                  class="flex min-h-[38px] items-center justify-center border-b border-r border-[#e5e7eb] px-3 py-2 text-sm leading-5 text-[#191a1d] transition-all"
                  :class="
                    isSpecValueSelected(spec.spec_name, specValue.spec_value_id)
                      ? 'relative z-[1] bg-[#e5e7eb] ring-1 ring-inset ring-[#0f0f10]'
                      : ''
                  "
                  @click="selectSpecValue(spec.spec_name, specValue.spec_value_id)"
                >
                  {{ specValue.spec_custom_value_name || specValue.spec_value_name }}
                </button>
              </div>

              <div v-if="specIndex < specs.length - 1" class="h-px w-full bg-[#e5e7eb]" />
            </div>
          </div>

          <div class="mt-8 flex items-center gap-6">
            <p class="min-w-0 flex-1 text-sm font-normal leading-5 text-[#4a5565]">
              <span>{{ t('ee3264ed.0bf60b') }}</span>
              <span v-if="showStartNum" class="text-xs font-normal leading-4 text-[#8f99aa]">
                {{ t('2043bbcc.989408', { count: quantityMin }) }}
              </span>
            </p>
            <QuantityStepper
              class="shrink-0"
              :quantity="quantity"
              :min="quantityMin"
              :max="quantityMax"
              :loading="confirmLoading"
              @decrease="decreaseQuantity"
              @increase="increaseQuantity"
            />
          </div>
        </div>

        <div class="border-t border-[#e5e7eb] px-6 py-4">
          <button
            type="button"
            class="flex h-12 w-full items-center justify-center bg-[#0f0f10] text-sm font-medium leading-5 text-white transition-colors hover:bg-[#191a1d] disabled:cursor-not-allowed disabled:opacity-60"
            :disabled="confirmLoading || !canConfirm"
            @click="handleConfirm"
          >
            <UIcon
              v-if="confirmLoading"
              name="i-heroicons-arrow-path"
              class="mr-2 h-4 w-4 animate-spin"
            />
            {{ t('464b6330.fb4e7c') }}
          </button>
        </div>
      </template>
    </div>
  </ECDrawer>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import ECDrawer from '~/components/ECDrawer/ECDrawer.vue'
import QuantityStepper from '~/components/BCMiniCartItem/QuantityStepper.vue'
import BCProductMarketingTags from '~/components/BCProductMarketingTags/BCProductMarketingTags.vue'
import { useProductPriceDisplay } from '~/composables/useProductPriceDisplay'
import { mapPromotionTags } from '~/utils/promotionTags'
import {
  buildSpecIdString,
  getInitialSelectedSpecs,
  parseProductSpecs,
  resolvePriceCents,
  resolveProductStartNum,
  resolveProductStock,
  resolveQuantityMin,
  resolveSkuItemId,
} from '~/utils/productSku'
import type { ProductSkuData, ProductSpec } from '~/utils/productSku'
import { resolveDistributorId } from '~/utils/resolveDistributorId'
import { collectApiClient } from '~/infrastructure/http/clients/CollectApiClient'
import { useAuthGuard } from '~/composables/useAuthGuard'
import { useToastMessage } from '~/composables/useToastMessage'
import { logger } from '~/utils/log'

interface Props {
  modelValue: boolean
  productData: ProductSkuData | null
  loading?: boolean
  confirmLoading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  confirmLoading: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  close: []
  confirm: [payload: { itemId: string; num: number; distributorId: string }]
}>()

const { t } = useI18n()
const toast = useToastMessage()
const { requireAuth, isLoggedIn } = useAuthGuard()

const selectedSpecs = ref<Record<string, number>>({})
const quantity = ref(1)
const isFavorite = ref(false)

const productItemId = computed(() =>
  String(props.productData?.item_id ?? props.productData?.itemId ?? '')
)

const favoriteIconName = computed(() =>
  isFavorite.value ? 'i-heroicons-heart-solid' : 'i-heroicons-heart'
)

const specs = computed<ProductSpec[]>(() => parseProductSpecs(props.productData?.item_spec_desc))

const marketingTags = computed(() => mapPromotionTags(props.productData ?? {}))

const productTitle = computed(() =>
  String(props.productData?.item_name ?? props.productData?.itemName ?? '')
)

const currentSpecIdString = computed(() => buildSpecIdString(specs.value, selectedSpecs.value))

const resolvedItemId = computed(() =>
  resolveSkuItemId(props.productData, currentSpecIdString.value)
)

const currentStock = computed(() =>
  resolveProductStock(props.productData, currentSpecIdString.value)
)

const productStartNum = computed(() => resolveProductStartNum(props.productData))

const showStartNum = computed(() => productStartNum.value > 0)

const quantityMin = computed(() => resolveQuantityMin(props.productData, currentSpecIdString.value))

const quantityMax = computed(() => {
  const stock = currentStock.value
  const max = stock > 0 ? stock : quantityMin.value
  return Math.max(max, quantityMin.value)
})

const salePriceCents = computed(() =>
  resolvePriceCents(props.productData, currentSpecIdString.value, 'price')
)

const marketPriceCents = computed(() =>
  resolvePriceCents(props.productData, currentSpecIdString.value, 'market_price')
)

const memberPriceCents = computed(() =>
  resolvePriceCents(props.productData, currentSpecIdString.value, 'member_price')
)

const { finalPriceCents, formatDisplayFromFen, showMarketPrice } = useProductPriceDisplay({
  salePriceCents,
  marketPriceCents,
  memberPriceCents,
})

const canConfirm = computed(() => Boolean(resolvedItemId.value) && currentStock.value > 0)

async function syncFavoriteStatus() {
  if (!productItemId.value || !isLoggedIn.value) {
    isFavorite.value = false
    return
  }

  try {
    const response = await collectApiClient.getCollectItemList()
    const currentData = response?.data ?? response ?? {}
    const currentList = Array.isArray(currentData.list) ? currentData.list : []
    isFavorite.value = currentList.some((item: any) => {
      const currentItemId = String(
        item.id ?? item.item_id ?? item.goods_id ?? item.collect_id ?? ''
      )
      return currentItemId === productItemId.value
    })
  } catch (error) {
    logger.warn('[product-sku-drawer] sync favorite status failed', error)
    isFavorite.value = false
  }
}

async function toggleFavorite() {
  if (!productItemId.value) return

  await requireAuth(
    async () => {
      if (isFavorite.value) {
        await collectApiClient.removeCollectItems([productItemId.value])
        toast.show(t('464b6330.b46077'))
      } else {
        await collectApiClient.addCollectItem(productItemId.value)
        toast.show(t('464b6330.9e9a9a'))
      }
      isFavorite.value = !isFavorite.value
    },
    {
      loginMessage: t('464b6330.39bf36'),
      redirectAfterLogin: true,
    }
  )
}

watch(
  () => props.productData,
  (data) => {
    if (!data) {
      selectedSpecs.value = {}
      quantity.value = 1
      isFavorite.value = false
      return
    }

    selectedSpecs.value = getInitialSelectedSpecs(parseProductSpecs(data.item_spec_desc))
    quantity.value = resolveQuantityMin(data, buildSpecIdString(specs.value, selectedSpecs.value))
    void syncFavoriteStatus()
  },
  { immediate: true }
)

watch(
  () => props.modelValue,
  (open) => {
    if (open && props.productData) {
      void syncFavoriteStatus()
    }
  }
)

watch(quantityMin, (min) => {
  if (quantity.value < min) {
    quantity.value = min
  }
})

watch(currentSpecIdString, () => {
  quantity.value = quantityMin.value
})

function isSpecValueSelected(specName: string, specValueId: number) {
  return selectedSpecs.value[specName] === specValueId
}

function selectSpecValue(specName: string, specValueId: number) {
  selectedSpecs.value[specName] = specValueId
}

function decreaseQuantity() {
  if (quantity.value > quantityMin.value) {
    quantity.value -= 1
  }
}

function increaseQuantity() {
  if (quantity.value < quantityMax.value) {
    quantity.value += 1
  }
}

function closeDrawer() {
  emit('update:modelValue', false)
  emit('close')
}

function handleConfirm() {
  if (!canConfirm.value) return

  emit('confirm', {
    itemId: resolvedItemId.value,
    num: quantity.value,
    distributorId: resolveDistributorId(
      props.productData?.distributor_id ?? props.productData?.distributorId
    ),
  })
}
</script>
