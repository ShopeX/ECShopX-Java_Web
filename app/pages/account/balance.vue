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
          <div class="mb-8 flex items-center text-[16px] font-medium leading-6">
            <NuxtLink
              :to="localePath('/account')"
              class="text-[#191a1d] hover:underline"
              data-testid="balance-breadcrumb-account"
            >
              个人中心
            </NuxtLink>
            <span class="text-[#8f99aa]">&nbsp;/&nbsp;我的余额</span>
          </div>

          <div class="grid items-start gap-4 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
            <div class="flex min-w-0 flex-col gap-4">
              <section class="overflow-hidden bg-gradient-to-r from-[#5b8df8] to-[#3b82f6]">
                <div class="flex items-center justify-between px-6 pb-4 pt-6">
                  <div class="flex flex-col gap-2">
                    <span class="text-[12px] leading-4 text-white/80">账户可用余额 (元)</span>
                    <span class="text-[24px] font-medium leading-9 text-white">
                      {{ formattedBalance }}
                    </span>
                  </div>
                  <button
                    type="button"
                    class="border border-white px-4 py-2 text-[12px] leading-4 text-white transition-colors hover:bg-white/10"
                    data-testid="recharge-records"
                    @click="showNotice('充值记录将在交易完成后开放')"
                  >
                    充值记录
                  </button>
                </div>
                <div class="flex items-center justify-between bg-black/25 px-6 py-2.5 text-white">
                  <span class="text-[12px] leading-4">
                    本月已消费 (元)：<strong class="text-[14px] font-medium">{{
                      monthlySpent
                    }}</strong>
                  </span>
                  <button
                    type="button"
                    class="text-[12px] leading-4 hover:underline"
                    data-testid="consumption-records"
                    @click="showNotice('消费记录将在交易完成后开放')"
                  >
                    消费记录 &gt;
                  </button>
                </div>
              </section>

              <section class="flex flex-col gap-3" aria-labelledby="recharge-amount-title">
                <h2
                  id="recharge-amount-title"
                  class="text-[14px] font-medium leading-5 text-[#364153]"
                >
                  充值金额
                </h2>
                <div class="grid grid-cols-3 gap-3">
                  <button
                    v-for="option in rechargeOptions"
                    :key="option.id"
                    type="button"
                    class="relative flex h-[60px] flex-col items-center justify-center gap-1 overflow-hidden border bg-white px-3 transition-colors"
                    :class="
                      selectedAmount === option.amount
                        ? 'border-[#191a1d]'
                        : 'border-[#e5e5e5] hover:border-[#8f99aa]'
                    "
                    data-testid="recharge-option"
                    :data-selected="selectedAmount === option.amount"
                    @click="selectedAmount = option.amount"
                  >
                    <span class="text-[16px] font-medium leading-6 text-[#191a1d]">
                      {{ option.amount }}元
                    </span>
                    <span v-if="option.gift" class="text-[11px] leading-4 text-[#d0112f]">
                      {{ option.gift }}
                    </span>
                    <span
                      v-if="selectedAmount === option.amount"
                      class="absolute bottom-0 right-0 flex h-[18px] w-[18px] items-center justify-center bg-[#191a1d]"
                    >
                      <UIcon name="i-heroicons-check" class="h-[11px] w-[11px] text-white" />
                    </span>
                  </button>
                </div>
              </section>

              <section class="border border-[#e5e5e5] bg-white" aria-label="支付方式">
                <button
                  v-for="method in paymentMethods"
                  :key="method.code"
                  type="button"
                  class="flex h-10 w-full items-center justify-between border-b border-[#e5e5e5] px-4 last:border-b-0"
                  data-testid="payment-method"
                  :data-selected="selectedPayment === method.code"
                  @click="selectedPayment = method.code"
                >
                  <span class="flex items-center gap-2.5 text-[14px] leading-5 text-[#4a5565]">
                    <img :src="method.icon" :alt="method.name" class="h-6 w-6" />
                    {{ method.name }}
                  </span>
                  <span
                    class="flex h-[14px] w-[14px] items-center justify-center border border-[#191a1d]"
                    :class="selectedPayment === method.code ? 'bg-[#191a1d]' : 'bg-white'"
                  >
                    <UIcon
                      v-if="selectedPayment === method.code"
                      name="i-heroicons-check"
                      class="h-[10px] w-[10px] text-white"
                    />
                  </span>
                </button>
              </section>

              <label
                class="flex cursor-pointer items-center gap-1 text-[12px] leading-4 text-[#4a5565]"
                data-testid="recharge-agreement"
              >
                <input v-model="agreed" type="checkbox" class="sr-only" />
                <span
                  class="flex h-[14px] w-[14px] shrink-0 items-center justify-center border border-[#191a1d]"
                  :class="agreed ? 'bg-[#191a1d]' : 'bg-white'"
                >
                  <UIcon
                    v-if="agreed"
                    name="i-heroicons-check"
                    class="h-[10px] w-[10px] text-white"
                  />
                </span>
                <span>我已仔细阅读并同意</span>
                <button
                  type="button"
                  class="text-[#3196f9] hover:underline"
                  @click.prevent="showAgreement = true"
                >
                  《会员充值协议》
                </button>
              </label>

              <button
                type="button"
                class="flex min-h-12 w-full items-center justify-center bg-[#0f0f10] px-4 py-4 text-[14px] font-medium leading-5 text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                :disabled="submitting"
                data-testid="recharge-submit"
                @click="handleRecharge"
              >
                {{ submitting ? '正在创建订单...' : `¥${selectedAmount.toFixed(2)} 立即支付` }}
              </button>
            </div>

            <section
              class="border border-[#e5e5e5] px-4 py-5 text-[#4a5565]"
              aria-labelledby="deposit-note-title"
            >
              <h2 id="deposit-note-title" class="mb-3 text-[14px] leading-5 text-[#364153]">
                会员储值说明
              </h2>
              <div
                v-if="agreement"
                class="whitespace-pre-wrap text-[12px] leading-4"
                v-html="agreement"
              />
              <ol v-else class="flex list-decimal flex-col gap-2 pl-4 text-[12px] leading-4">
                <li>储值金额将在支付成功后实时到账，可用于后续订单支付。</li>
                <li>除非特别说明，以上“国内”指中国大陆，不含港澳台地区。</li>
                <li>如遇充值或到账问题，请联系商城客服协助处理。</li>
              </ol>
            </section>
          </div>

          <p v-if="notice" class="mt-4 text-[12px] leading-4 text-[#d0112f]" role="status">
            {{ notice }}
          </p>
        </main>
      </div>
    </div>

    <div class="flex min-h-screen flex-col md:hidden">
      <AccountH5FilterBar title="个人中心 / 我的余额" :active-key="activeMenu" />
      <main class="flex flex-1 flex-col gap-4 px-4 py-4">
        <section class="overflow-hidden bg-gradient-to-r from-[#5b8df8] to-[#3b82f6]">
          <div class="flex items-center justify-between px-5 pb-4 pt-5">
            <div class="flex flex-col gap-1.5">
              <span class="text-[12px] leading-4 text-white/80">账户可用余额 (元)</span>
              <span class="text-[24px] font-medium leading-9 text-white">{{
                formattedBalance
              }}</span>
            </div>
            <button
              type="button"
              class="border border-white px-3 py-2 text-[12px] leading-4 text-white"
              @click="showNotice('充值记录将在交易完成后开放')"
            >
              充值记录
            </button>
          </div>
          <div
            class="flex items-center justify-between bg-black/25 px-5 py-2.5 text-[12px] leading-4 text-white"
          >
            <span
              >本月已消费 (元)：<strong class="font-medium">{{ monthlySpent }}</strong></span
            >
            <button type="button" @click="showNotice('消费记录将在交易完成后开放')">
              消费记录 &gt;
            </button>
          </div>
        </section>

        <section class="flex flex-col gap-3">
          <h2 class="text-[14px] font-medium leading-5 text-[#364153]">充值金额</h2>
          <div class="grid grid-cols-3 gap-2">
            <button
              v-for="option in rechargeOptions"
              :key="`mobile-${option.id}`"
              type="button"
              class="relative flex h-[60px] flex-col items-center justify-center gap-1 border bg-white"
              :class="selectedAmount === option.amount ? 'border-[#191a1d]' : 'border-[#e5e5e5]'"
              @click="selectedAmount = option.amount"
            >
              <span class="text-[16px] font-medium leading-6 text-[#191a1d]"
                >{{ option.amount }}元</span
              >
              <span v-if="option.gift" class="text-[11px] leading-4 text-[#d0112f]">{{
                option.gift
              }}</span>
              <span
                v-if="selectedAmount === option.amount"
                class="absolute bottom-0 right-0 flex h-[18px] w-[18px] items-center justify-center bg-[#191a1d]"
                ><UIcon name="i-heroicons-check" class="h-[11px] w-[11px] text-white"
              /></span>
            </button>
          </div>
        </section>

        <section class="border border-[#e5e5e5] bg-white" aria-label="支付方式">
          <button
            v-for="method in paymentMethods"
            :key="`mobile-${method.code}`"
            type="button"
            class="flex h-11 w-full items-center justify-between border-b border-[#e5e5e5] px-4 last:border-b-0"
            @click="selectedPayment = method.code"
          >
            <span class="flex items-center gap-2.5 text-[14px] leading-5 text-[#4a5565]"
              ><img :src="method.icon" :alt="method.name" class="h-6 w-6" />{{ method.name }}</span
            >
            <span
              class="flex h-[14px] w-[14px] items-center justify-center border border-[#191a1d]"
              :class="selectedPayment === method.code ? 'bg-[#191a1d]' : 'bg-white'"
              ><UIcon
                v-if="selectedPayment === method.code"
                name="i-heroicons-check"
                class="h-[10px] w-[10px] text-white"
            /></span>
          </button>
        </section>

        <label class="flex cursor-pointer items-center gap-1 text-[12px] leading-4 text-[#4a5565]">
          <input v-model="agreed" type="checkbox" class="sr-only" />
          <span
            class="flex h-[14px] w-[14px] shrink-0 items-center justify-center border border-[#191a1d]"
            :class="agreed ? 'bg-[#191a1d]' : 'bg-white'"
            ><UIcon v-if="agreed" name="i-heroicons-check" class="h-[10px] w-[10px] text-white"
          /></span>
          <span>我已仔细阅读并同意</span
          ><button type="button" class="text-[#3196f9]" @click.prevent="showAgreement = true">
            《会员充值协议》
          </button>
        </label>
        <button
          type="button"
          class="flex min-h-12 w-full items-center justify-center bg-[#0f0f10] px-4 py-4 text-[14px] font-medium leading-5 text-white disabled:opacity-50"
          :disabled="submitting"
          @click="handleRecharge"
        >
          {{ submitting ? '正在创建订单...' : `¥${selectedAmount.toFixed(2)} 立即支付` }}
        </button>
        <p v-if="notice" class="text-[12px] leading-4 text-[#d0112f]" role="status">{{ notice }}</p>
        <section class="border border-[#e5e5e5] px-4 py-5 text-[#4a5565]">
          <h2 class="mb-3 text-[14px] leading-5 text-[#364153]">会员储值说明</h2>
          <div
            v-if="agreement"
            class="whitespace-pre-wrap text-[12px] leading-4"
            v-html="agreement"
          />
          <ol v-else class="flex list-decimal flex-col gap-2 pl-4 text-[12px] leading-4">
            <li>储值金额将在支付成功后实时到账，可用于后续订单支付。</li>
            <li>除非特别说明，以上“国内”指中国大陆，不含港澳台地区。</li>
            <li>如遇充值或到账问题，请联系商城客服协助处理。</li>
          </ol>
        </section>
      </main>
    </div>

    <UModal v-model:open="showAgreement" title="会员充值协议">
      <template #body>
        <div
          class="max-h-[60vh] overflow-y-auto whitespace-pre-wrap text-sm leading-6 text-[#4a5565]"
        >
          {{
            agreement ||
            '储值金额将在支付成功后实时到账。具体使用规则以商城公布的会员服务条款为准。'
          }}
        </div>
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
  depositApiClient,
  type IRechargeRuleItem,
} from '~/infrastructure/http/clients/DepositApiClient'

definePageMeta({ layout: 'default' })

interface RechargeOption {
  id: string
  amount: number
  gift?: string
}

interface PaymentOption {
  code: string
  name: string
  icon: string
}

const router = useRouter()
const localePath = useLocalePath()
const { userInfo } = useAuth()
const activeMenu = ref('profile')
const balanceFen = ref<number | null>(null)
const rechargeOptions = ref<RechargeOption[]>([
  { id: '10', amount: 10 },
  { id: '20', amount: 20 },
  { id: '30', amount: 30 },
  { id: '50', amount: 50, gift: '送5元' },
  { id: '100', amount: 100, gift: '送20积分' },
  { id: '200', amount: 200, gift: '送50积分' },
])
const paymentMethods: PaymentOption[] = [
  { code: 'wxpayh5', name: '微信支付', icon: '/images/payment/wechat-pay.svg' },
  { code: 'alipayh5', name: '支付宝支付', icon: '/images/payment/alipay.svg' },
]
const selectedAmount = ref(10)
const selectedPayment = ref('alipayh5')
const agreed = ref(true)
const agreement = ref('')
const submitting = ref(false)
const notice = ref('')
const showAgreement = ref(false)

const formattedBalance = computed(() => ((balanceFen.value ?? 0) / 100).toFixed(2))
const monthlySpent = computed(() => '0.00')

function normalizeRule(rule: IRechargeRuleItem, index: number): RechargeOption | null {
  const amount = Number(rule.money)
  if (!Number.isFinite(amount) || amount <= 0) return null

  const ruleType = String(rule.ruleType ?? rule.rule_type ?? '').toLowerCase()
  const ruleData = rule.ruleData ?? rule.rule_data
  const gift =
    ruleData != null && ruleData !== ''
      ? `送${ruleData}${ruleType.includes('money') ? '元' : '积分'}`
      : undefined

  return { id: String(rule.id ?? `${amount}-${index}`), amount, gift }
}

async function loadMemberBalance() {
  const [balanceResult, rulesResult, agreementResult] = await Promise.allSettled([
    depositApiClient.getDepositInfo(),
    depositApiClient.getRechargeRuleList(),
    depositApiClient.getRechargeAgreement(),
  ])

  if (balanceResult.status === 'fulfilled') {
    const data = (balanceResult.value?.data ?? balanceResult.value ?? {}) as Record<string, any>
    const value = Number(data.deposit ?? 0)
    balanceFen.value = Number.isFinite(value) ? value : 0
  }

  if (rulesResult.status === 'fulfilled') {
    const payload = rulesResult.value?.data ?? rulesResult.value ?? {}
    const list = Array.isArray(payload.list) ? payload.list : []
    const normalized = list.map(normalizeRule).filter(Boolean) as RechargeOption[]
    if (normalized.length > 0) {
      rechargeOptions.value = normalized.slice(0, 6)
      if (!rechargeOptions.value.some((option) => option.amount === selectedAmount.value)) {
        selectedAmount.value = rechargeOptions.value[0]?.amount ?? selectedAmount.value
      }
    }
  }

  if (agreementResult.status === 'fulfilled') {
    const payload = agreementResult.value?.data ?? agreementResult.value ?? {}
    agreement.value = String(payload.content ?? '')
  }
}

function showNotice(message: string) {
  notice.value = message
  window.setTimeout(() => {
    if (notice.value === message) notice.value = ''
  }, 3000)
}

async function handleRecharge() {
  if (!agreed.value) {
    showNotice('请先阅读并同意会员充值协议')
    return
  }

  submitting.value = true
  notice.value = ''
  try {
    const response = await depositApiClient.rechargeNew({
      total_fee: Math.round(selectedAmount.value * 100),
      detail: `会员充值${selectedAmount.value}元`,
      pay_type: selectedPayment.value,
    })
    const payload = response?.data ?? response
    const orderId = payload?.order_id ?? payload?.orderId
    if (!orderId) throw new Error('missing recharge order id')
    await router.push(localePath(`/payment?orderId=${orderId}` as any))
  } catch {
    showNotice('充值订单创建失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

function handleLogout() {
  console.log('用户已退出登录')
}

onMounted(loadMemberBalance)
</script>
