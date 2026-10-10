<template>
  <div class="min-h-screen bg-white" data-testid="account-balance-page">
    <div
      class="hidden content-stretch items-start justify-center px-[128px] py-[32px] relative shrink-0 w-full md:flex"
    >
      <div
        class="content-stretch flex flex-[1_0_0] gap-[64px] items-start min-h-px min-w-px relative lg:min-h-[calc(100vh-var(--layout-header-height,68px)-64px)]"
      >
        <aside class="w-64 shrink-0 lg:sticky lg:top-[var(--layout-header-height,68px)]">
          <AccountMenu v-model="activeMenu" @logout="handleLogout" />
        </aside>

        <main class="min-w-0 flex-1">
          <h1 class="mb-[30px] text-[24px] font-medium leading-normal text-[#1a1d20]">我的余额</h1>

          <div
            v-if="blocked"
            class="border border-[#e5e5e5] px-6 py-16 text-center"
            data-testid="deposit-closed-notice"
          >
            <p class="text-[16px] font-medium text-[#191a1d]">会员储值暂未开放</p>
            <NuxtLink
              :to="localePath('/account')"
              class="mt-6 inline-flex bg-[#0a0a0a] px-8 py-3 text-[14px] text-white"
            >
              返回个人中心
            </NuxtLink>
          </div>

          <div
            v-else-if="loadError"
            class="border border-[#e5e5e5] px-6 py-12 text-center"
            data-testid="balance-load-error"
          >
            <p class="text-[14px] text-[#4a5565]">余额信息加载失败</p>
            <button
              type="button"
              class="mt-4 border border-[#0a0a0a] px-6 py-2 text-[14px]"
              @click="loadPage"
            >
              重试
            </button>
          </div>

          <div v-else class="flex items-start gap-[30px]" data-testid="balance-recharge-layout">
            <div class="flex w-full max-w-[449px] shrink-0 flex-col gap-5">
              <section
                class="flex flex-col gap-4 p-4"
                data-testid="balance-summary-card"
                :style="balanceCardStyle"
              >
                <div class="flex items-center justify-between">
                  <div class="flex flex-col gap-1">
                    <span class="text-[13px] font-medium text-[#d4eaff]">账户可用余额 (元)</span>
                    <span class="text-[36px] leading-none text-white">{{ formattedBalance }}</span>
                  </div>
                  <NuxtLink
                    :to="localePath('/account/deposit/recharge-records')"
                    class="flex h-[33px] items-center justify-center rounded-full bg-white px-6 text-[15px] text-[#3296fa]"
                    data-testid="recharge-records"
                  >
                    充值记录
                  </NuxtLink>
                </div>
                <div
                  class="flex items-center justify-between rounded-lg bg-white p-3"
                  data-testid="monthly-spent-bar"
                >
                  <div class="flex items-center gap-1 text-[13px] text-[#626875]">
                    <span>本月已消费 (元):</span>
                    <strong class="text-[16px] font-normal text-[#1a1d20]">{{
                      monthlySpentLabel
                    }}</strong>
                  </div>
                  <NuxtLink
                    :to="localePath('/account/deposit/consumption')"
                    class="flex items-center gap-0.5 text-[12px] text-[#3296fa]"
                    data-testid="consumption-records"
                  >
                    消费记录
                    <UIcon name="i-heroicons-chevron-right" class="h-2.5 w-2.5" />
                  </NuxtLink>
                </div>
              </section>

              <section class="flex flex-col gap-[11px]" aria-label="充值金额">
                <div class="grid grid-cols-3 gap-[11px]">
                  <button
                    v-for="option in rechargeOptions"
                    :key="option.id"
                    type="button"
                    class="relative flex h-16 flex-col items-center justify-center gap-0.5 border"
                    :class="
                      selectedId === option.id
                        ? 'border-[#1a1d20] bg-[#f5f5f5]'
                        : 'border-[#eaebee] bg-white'
                    "
                    data-testid="recharge-option"
                    :data-selected="selectedId === option.id"
                    @click="selectOption(option)"
                  >
                    <span class="text-[16px] font-bold text-[#1a1d20]">{{ option.amount }}元</span>
                    <span v-if="option.gift" class="text-[11px] text-[#fa3534]">{{
                      option.gift
                    }}</span>
                    <span
                      v-if="selectedId === option.id"
                      class="absolute bottom-0 right-0 flex size-4 items-center justify-center bg-[#1a1d20]"
                    >
                      <UIcon name="i-heroicons-check" class="size-2 text-white" />
                    </span>
                  </button>
                </div>
                <p
                  v-if="!rechargeOptions.length"
                  class="text-[12px] text-[#d0112f]"
                  data-testid="recharge-rules-empty"
                >
                  暂无可用充值面额
                </p>
              </section>

              <section
                class="overflow-hidden rounded-xl border border-[#e5e7eb] bg-white"
                aria-label="支付方式"
              >
                <button
                  v-for="method in paymentMethods"
                  :key="method.code"
                  type="button"
                  class="flex h-[61px] w-full items-center justify-between border-b border-[#e5e7eb] px-4 last:border-b-0"
                  data-testid="payment-method"
                  :data-selected="selectedPayment === method.code"
                  @click="selectedPayment = method.code"
                >
                  <span class="flex items-center gap-3 text-[15px] text-[#1a1d20]">
                    <img
                      v-if="method.icon"
                      :src="method.icon"
                      :alt="method.name"
                      class="h-[17px] w-[19px] object-contain"
                    />
                    {{ method.name }}
                  </span>
                  <span
                    class="flex size-[18px] items-center justify-center rounded-[9px] border border-[#1a1d20]"
                    :class="selectedPayment === method.code ? 'bg-[#1a1d20]' : 'bg-white'"
                  >
                    <UIcon
                      v-if="selectedPayment === method.code"
                      name="i-heroicons-check"
                      class="size-2.5 text-white"
                    />
                  </span>
                </button>
                <p
                  v-if="!paymentMethods.length"
                  class="px-4 py-3 text-[12px] text-[#d0112f]"
                  data-testid="payment-methods-empty"
                >
                  暂无可用支付方式
                </p>
              </section>

              <div data-testid="recharge-agreement">
                <p
                  v-if="!hasAgreement"
                  class="text-[12px] text-[#d0112f]"
                  data-testid="agreement-missing"
                >
                  暂未配置充值协议
                </p>
                <label
                  v-else
                  class="flex cursor-pointer items-center gap-2.5 text-[12px] leading-[1.5] text-[#1a1d20]"
                >
                  <input v-model="agreed" type="checkbox" class="sr-only" />
                  <span
                    class="flex size-[15px] shrink-0 items-center justify-center rounded-[10px] border border-[#1a1d20]"
                    :class="agreed ? 'bg-[#1a1d20]' : 'bg-white'"
                  >
                    <UIcon
                      v-if="agreed"
                      name="i-heroicons-check"
                      class="size-2.5 text-white"
                    />
                  </span>
                  <span>
                    我已仔细阅读并同意
                    <button
                      type="button"
                      class="font-medium underline"
                      @click.prevent="showAgreement = true"
                    >
                      《会员充值协议》
                    </button>
                  </span>
                </label>
              </div>

              <button
                type="button"
                class="flex h-[50px] w-full items-center justify-center bg-[#0a0a0a] text-[16px] text-white disabled:cursor-not-allowed disabled:opacity-50"
                :disabled="!canSubmit"
                data-testid="recharge-submit"
                @click="handleRecharge"
              >
                {{
                  submitting ? '正在创建订单...' : `¥ ${selectedAmount.toFixed(2)} 立即支付`
                }}
              </button>

              <p
                v-if="notice"
                class="text-[12px] text-[#d0112f]"
                role="status"
                data-testid="recharge-notice"
              >
                {{ notice }}
              </p>
            </div>

            <section
              class="min-w-0 flex-1 border border-[#eaebee] p-4"
              data-testid="deposit-note"
              aria-labelledby="deposit-note-title"
            >
              <h2
                id="deposit-note-title"
                class="mb-3 text-[13px] font-bold leading-normal text-[#1a1d20]"
              >
                会员储值说明：
              </h2>
              <div
                v-if="depositDescription"
                class="whitespace-pre-wrap text-[11px] leading-[1.4] text-[#626875]"
                data-testid="deposit-note-content"
                v-html="depositDescription"
              />
              <div
                v-else
                class="flex flex-col gap-2 text-[11px] leading-[1.4] text-[#626875]"
                data-testid="deposit-note-fallback"
              >
                <p>1、以上信息是用户 {{ maskedMobile }} 截止至 {{ queryTime }} 的查询结果。</p>
                <p>2、储值金额将在支付成功后实时到账，可用于后续订单支付。</p>
                <p>3、如遇充值或到账问题，请联系商城客服协助处理。</p>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>

    <div class="flex min-h-screen flex-col md:hidden">
      <AccountH5FilterBar title="个人中心 / 我的余额" :active-key="activeMenu" />
      <main class="flex flex-1 flex-col gap-4 px-4 py-4">
        <div
          v-if="blocked"
          class="border border-[#e5e5e5] px-4 py-12 text-center"
        >
          <p class="text-[16px] font-medium text-[#191a1d]">会员储值暂未开放</p>
        </div>

        <template v-else-if="!loadError">
          <section class="flex flex-col gap-4 p-4" :style="balanceCardStyle">
            <div class="flex items-center justify-between">
              <div class="flex flex-col gap-1">
                <span class="text-[13px] text-[#d4eaff]">账户可用余额 (元)</span>
                <span class="text-[36px] leading-none text-white">{{ formattedBalance }}</span>
              </div>
              <NuxtLink
                :to="localePath('/account/deposit/recharge-records')"
                class="rounded-full bg-white px-5 py-2 text-[15px] text-[#3296fa]"
              >
                充值记录
              </NuxtLink>
            </div>
            <div class="flex items-center justify-between rounded-lg bg-white p-3">
              <span class="text-[13px] text-[#626875]">
                本月已消费 (元):
                <strong class="text-[#1a1d20]">{{ monthlySpentLabel }}</strong>
              </span>
              <NuxtLink
                :to="localePath('/account/deposit/consumption')"
                class="text-[12px] text-[#3296fa]"
              >
                消费记录 &gt;
              </NuxtLink>
            </div>
          </section>

          <div class="grid grid-cols-3 gap-[11px]">
            <button
              v-for="option in rechargeOptions"
              :key="option.id"
              type="button"
              class="relative flex h-16 flex-col items-center justify-center border"
              :class="
                selectedId === option.id
                  ? 'border-[#1a1d20] bg-[#f5f5f5]'
                  : 'border-[#eaebee] bg-white'
              "
              @click="selectOption(option)"
            >
              <span class="text-[16px] font-bold">{{ option.amount }}元</span>
              <span v-if="option.gift" class="text-[11px] text-[#fa3534]">{{ option.gift }}</span>
            </button>
          </div>

          <section class="overflow-hidden rounded-xl border border-[#e5e7eb]">
            <button
              v-for="method in paymentMethods"
              :key="method.code"
              type="button"
              class="flex h-[61px] w-full items-center justify-between border-b border-[#e5e7eb] px-4 last:border-b-0"
              @click="selectedPayment = method.code"
            >
              <span class="flex items-center gap-3 text-[15px]">
                <img
                  v-if="method.icon"
                  :src="method.icon"
                  :alt="method.name"
                  class="h-[17px] w-[19px] object-contain"
                />
                {{ method.name }}
              </span>
              <span
                class="flex size-[18px] items-center justify-center rounded-[9px] border border-[#1a1d20]"
                :class="selectedPayment === method.code ? 'bg-[#1a1d20]' : 'bg-white'"
              >
                <UIcon
                  v-if="selectedPayment === method.code"
                  name="i-heroicons-check"
                  class="size-2.5 text-white"
                />
              </span>
            </button>
          </section>

          <div>
            <p v-if="!hasAgreement" class="text-[12px] text-[#d0112f]">暂未配置充值协议</p>
            <label
              v-else
              class="flex cursor-pointer items-center gap-2.5 text-[12px] text-[#1a1d20]"
            >
              <input v-model="agreed" type="checkbox" class="sr-only" />
              <span
                class="flex size-[15px] items-center justify-center rounded-[10px] border border-[#1a1d20]"
                :class="agreed ? 'bg-[#1a1d20]' : 'bg-white'"
              >
                <UIcon v-if="agreed" name="i-heroicons-check" class="size-2.5 text-white" />
              </span>
              <span>
                我已仔细阅读并同意
                <button type="button" class="underline" @click.prevent="showAgreement = true">
                  《会员充值协议》
                </button>
              </span>
            </label>
          </div>

          <button
            type="button"
            class="flex h-[50px] w-full items-center justify-center bg-[#0a0a0a] text-[16px] text-white disabled:opacity-50"
            :disabled="!canSubmit"
            @click="handleRecharge"
          >
            {{ submitting ? '正在创建订单...' : `¥ ${selectedAmount.toFixed(2)} 立即支付` }}
          </button>
          <p v-if="notice" class="text-[12px] text-[#d0112f]">{{ notice }}</p>

          <section class="border border-[#eaebee] p-4" data-testid="deposit-note-mobile">
            <h2 class="mb-3 text-[13px] font-bold text-[#1a1d20]">会员储值说明：</h2>
            <div
              v-if="depositDescription"
              class="whitespace-pre-wrap text-[11px] leading-[1.4] text-[#626875]"
              data-testid="deposit-note-content-mobile"
              v-html="depositDescription"
            />
            <div
              v-else
              class="flex flex-col gap-2 text-[11px] leading-[1.4] text-[#626875]"
              data-testid="deposit-note-fallback-mobile"
            >
              <p>1、以上信息是用户 {{ maskedMobile }} 截止至 {{ queryTime }} 的查询结果。</p>
              <p>2、储值金额将在支付成功后实时到账，可用于后续订单支付。</p>
              <p>3、如遇充值或到账问题，请联系商城客服协助处理。</p>
            </div>
          </section>
        </template>
      </main>
    </div>

    <UModal v-model:open="showAgreement" title="会员充值协议">
      <template #body>
        <div
          class="max-h-[60vh] overflow-y-auto whitespace-pre-wrap text-sm leading-6 text-[#4a5565]"
          v-html="agreement"
        />
      </template>
    </UModal>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import AccountH5FilterBar from './components/AccountH5FilterBar.vue'
import AccountMenu from './components/AccountMenu.vue'
import { useAuth } from '~/composables/useAuth'
import {
  loadDepositAvailability,
} from '~/composables/useMemberDeposit'
import {
  formatFenToYuan,
  formatQueryTimestamp,
  maskMobile,
  resolveDepositAgreement,
  resolveDepositDescription,
  resolveDepositFen,
  resolveMonthlySpentFen,
} from '~/utils/memberDeposit'
import {
  depositApiClient,
  type IRechargeRuleItem,
} from '~/infrastructure/http/clients/DepositApiClient'
import { paymentApiClient } from '~/infrastructure/http/clients/PaymentApiClient'
import { resolvePaymentMethodIcon } from '~/utils/paymentMethodIcons'

definePageMeta({ layout: 'default' })

interface RechargeOption {
  id: string
  amount: number
  gift?: string
  ruleId?: string
}

interface PaymentOption {
  code: string
  name: string
  icon: string
}

const router = useRouter()
const localePath = useLocalePath()

/** Figma 163:1336 储值余额卡：蓝渐变 + 轻阴影 */
const balanceCardStyle = {
  background: 'linear-gradient(to right, #4ba1ff, #1b82f3)',
  boxShadow: '0px 8px 8px rgba(30, 131, 240, 0.13)',
}
const { userInfo } = useAuth()
const activeMenu = ref('profile')
const blocked = ref(false)
const loadError = ref(false)
const balanceFen = ref(0)
const monthlySpentFen = ref<number | null>(null)
const rechargeOptions = ref<RechargeOption[]>([])
const paymentMethods = ref<PaymentOption[]>([])
const selectedId = ref('')
const selectedPayment = ref('')
const agreed = ref(false)
const agreement = ref('')
const depositDescription = ref('')
const submitting = ref(false)
const notice = ref('')
const showAgreement = ref(false)
const queryTime = ref(formatQueryTimestamp())

const formattedBalance = computed(() => formatFenToYuan(balanceFen.value))
const monthlySpentLabel = computed(() =>
  monthlySpentFen.value == null ? '--' : formatFenToYuan(monthlySpentFen.value)
)
const maskedMobile = computed(() => maskMobile(userInfo.value?.mobile))
const selectedOption = computed(
  () => rechargeOptions.value.find((item) => item.id === selectedId.value) ?? null
)
const selectedAmount = computed(() => selectedOption.value?.amount ?? 0)
const hasAgreement = computed(() => !!agreement.value.trim())
const canSubmit = computed(
  () =>
    !submitting.value &&
    !blocked.value &&
    hasAgreement.value &&
    agreed.value &&
    !!selectedOption.value?.ruleId &&
    !!selectedPayment.value &&
    rechargeOptions.value.length > 0 &&
    paymentMethods.value.length > 0
)

function normalizeRule(rule: IRechargeRuleItem, index: number): RechargeOption | null {
  const amount = Number(rule.money)
  if (!Number.isFinite(amount) || amount <= 0) return null
  const ruleType = String(rule.ruleType ?? rule.rule_type ?? '').toLowerCase()
  const ruleData = rule.ruleData ?? rule.rule_data
  const gift =
    ruleData != null && ruleData !== ''
      ? `送${ruleData}${ruleType.includes('money') ? '元' : '积分'}`
      : undefined
  const ruleId = rule.id != null ? String(rule.id) : undefined
  return { id: ruleId ?? `${amount}-${index}`, amount, gift, ruleId }
}

function selectOption(option: RechargeOption) {
  selectedId.value = option.id
}

function getPaymentPlatform() {
  if (import.meta.client && typeof window !== 'undefined') {
    return window.innerWidth < 1024 ? 'h5' : 'pc'
  }
  return 'pc'
}

async function loadPaymentMethods() {
  try {
    const response = await paymentApiClient.getPaymentMethodList({
      platform: getPaymentPlatform(),
      order_type: 'deposit_recharge',
      distributor_id: 0,
    })
    const list = Array.isArray(response) ? response : ((response as any)?.data ?? [])
    const mapped = (Array.isArray(list) ? list : [])
      .map((item: any) => {
        const code = String(item.pay_type_code ?? item.code ?? '')
        return {
          code,
          name: String(item.pay_type_name ?? item.name ?? code),
          icon: resolvePaymentMethodIcon(code)?.src ?? '/images/payment/wechat-pay.svg',
        } as PaymentOption
      })
      .filter((item: PaymentOption) => !!item.code)
    paymentMethods.value = mapped
    if (!mapped.some((item) => item.code === selectedPayment.value)) {
      selectedPayment.value = mapped[0]?.code ?? ''
    }
  } catch {
    paymentMethods.value = []
    selectedPayment.value = ''
  }
}

async function loadPage() {
  loadError.value = false
  depositDescription.value = ''
  const { enabled, info } = await loadDepositAvailability()
  if (!enabled) {
    blocked.value = true
    return
  }
  blocked.value = false

  if (!info) {
    loadError.value = true
    return
  }

  balanceFen.value = resolveDepositFen(info)
  monthlySpentFen.value = resolveMonthlySpentFen(info)
  queryTime.value = formatQueryTimestamp()

  const [rulesResult, agreementResult] = await Promise.allSettled([
    depositApiClient.getRechargeRuleList(),
    depositApiClient.getRechargeAgreement(),
  ])

  if (rulesResult.status === 'fulfilled') {
    const payload = rulesResult.value?.data ?? rulesResult.value ?? {}
    const list = Array.isArray((payload as any).list) ? (payload as any).list : []
    const normalized = list.map(normalizeRule).filter(Boolean) as RechargeOption[]
    rechargeOptions.value = normalized
    if (!normalized.some((item) => item.id === selectedId.value)) {
      selectedId.value = normalized[0]?.id ?? ''
    }
  }

  // ECX-10471：同一接口拆字段——说明用 description_content，协议用 protocol_content/content
  if (agreementResult.status === 'fulfilled') {
    const payload = (agreementResult.value as any)?.data ?? agreementResult.value ?? {}
    agreement.value = resolveDepositAgreement(payload)
    depositDescription.value = resolveDepositDescription(payload)
  } else {
    agreement.value = ''
    depositDescription.value = ''
  }

  agreed.value = false
  await loadPaymentMethods()
}

function showNotice(message: string) {
  notice.value = message
  window.setTimeout(() => {
    if (notice.value === message) notice.value = ''
  }, 3000)
}

async function handleRecharge() {
  if (blocked.value) {
    showNotice('会员储值暂未开放')
    return
  }
  if (!hasAgreement.value) {
    showNotice('暂未配置充值协议')
    return
  }
  if (!agreed.value) {
    showNotice('请先阅读并同意会员充值协议')
    return
  }
  if (!selectedOption.value || !selectedPayment.value) {
    showNotice('请选择充值金额和支付方式')
    return
  }
  if (!selectedOption.value.ruleId) {
    showNotice('请选择有效充值面额')
    return
  }
  if (submitting.value) return

  submitting.value = true
  notice.value = ''
  try {
    const amount = selectedOption.value.amount
    const selectedFee = Math.round(amount * 100)
    const body = {
      total_fee: selectedFee,
      detail: `会员充值${amount}元`,
      pay_type: selectedPayment.value,
      recharge_rule_id: selectedOption.value.ruleId,
      distributor_id: 0,
    }
    const response = await depositApiClient.rechargeNew(body)
    const payload = (response?.data ?? response ?? {}) as Record<string, any>
    const orderId = String(payload.order_id ?? payload.orderId ?? '')
    if (!orderId) throw new Error('missing recharge order id')

    // 后端对未过期 NOTPAY 单幂等复用原 order_id；展示/支付金额必须以原单为准
    const pendingKey = 'deposit_recharge_pending'
    let cached: { orderId?: string; totalFee?: number } = {}
    try {
      cached = JSON.parse(sessionStorage.getItem(pendingKey) || '{}')
    } catch {
      cached = {}
    }

    let totalFee = selectedFee
    const reused =
      Boolean(payload.reused_pending_order) ||
      (cached.orderId === orderId && Number(cached.totalFee) > 0)

    if (reused) {
      if (cached.orderId === orderId && Number(cached.totalFee) > 0) {
        totalFee = Number(cached.totalFee)
      }
      // 不再请求 order_new 查 CZ 单：该接口不适用于储值流水，金额以本地缓存为准
      if (totalFee !== selectedFee) {
        showNotice(
          `您有一笔未支付充值（¥${(totalFee / 100).toFixed(2)}），请先完成支付后再更换面额`
        )
      } else {
        showNotice('您有一笔未支付充值，将继续支付该笔订单')
      }
    } else {
      sessionStorage.setItem(
        pendingKey,
        JSON.stringify({ orderId, totalFee: selectedFee, ruleId: selectedOption.value.ruleId })
      )
    }

    await router.push(
      localePath({
        path: '/payment',
        query: {
          orderId,
          from: 'recharge',
          totalFee: String(totalFee),
          // 同 orderId 复用时强制刷新支付页（避免 Nuxt 复用实例不重载）
          _t: String(Date.now()),
        },
      } as any)
    )
  } catch {
    showNotice('充值订单创建失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

function handleLogout() {
  console.log('用户已退出登录')
}

onMounted(loadPage)
</script>
