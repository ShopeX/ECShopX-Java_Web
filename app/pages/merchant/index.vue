<template>
  <div class="min-h-screen bg-white">
    <div class="mx-auto flex w-full max-w-[720px] flex-col px-4 py-6 md:px-0 md:py-10">
      <h1 class="text-xl font-medium leading-7 text-[#191a1d]">
        {{ t('merchantSettlement.pageTitle') }}
      </h1>

      <div v-if="loading && !baseSetting" class="py-16 text-center text-sm text-[#4a5565]">
        {{ t('registration.loading') }}
      </div>

      <template v-else>
        <!-- 协议 -->
        <section
          v-if="baseSetting?.content"
          class="mt-6 rounded border border-[#e5e7eb] bg-[#fafafa] p-4 text-sm leading-6 text-[#364153]"
        >
          <h2 class="mb-2 font-medium text-[#191a1d]">{{ t('merchantSettlement.agreement') }}</h2>
          <div class="prose prose-sm max-w-none" v-html="baseSetting.content" />
        </section>

        <!-- 入驻登录 -->
        <section v-if="!isMerchantLoggedIn" class="mt-8 flex flex-col gap-4">
          <h2 class="text-base font-medium text-[#191a1d]">{{ t('merchantSettlement.loginTitle') }}</h2>
          <p class="text-sm leading-5 text-[#4a5565]">{{ t('merchantSettlement.loginHint') }}</p>
          <input
            v-model="loginMobile"
            type="tel"
            class="field-input"
            :placeholder="t('merchantSettlement.mobile')"
          />
          <input
            v-model="loginVcode"
            type="text"
            class="field-input"
            :placeholder="t('merchantSettlement.vcode')"
          />
          <button
            type="button"
            class="btn-primary"
            :disabled="loading"
            @click="login"
          >
            {{ t('merchantSettlement.login') }}
          </button>
        </section>

        <template v-else>
          <div class="mt-4 flex items-center justify-between">
            <p class="text-sm text-[#4a5565]">{{ loginMobile || '—' }}</p>
            <button type="button" class="text-sm text-[#4a5565] underline" @click="logout">
              {{ t('merchantSettlement.logout') }}
            </button>
          </div>

          <div v-if="submitted" class="mt-10 flex flex-col gap-3 text-center">
            <p class="text-lg font-medium text-[#191a1d]">{{ t('merchantSettlement.submittedTitle') }}</p>
            <p class="text-sm text-[#4a5565]">{{ t('merchantSettlement.submittedHint') }}</p>
            <pre
              v-if="auditResult"
              class="mt-4 overflow-auto rounded bg-[#f3f4f7] p-4 text-left text-xs text-[#364153]"
              >{{ JSON.stringify(auditResult, null, 2) }}</pre
            >
          </div>

          <template v-else>
            <!-- 步骤条 -->
            <nav class="mt-8 flex gap-4 border-b border-[#e5e7eb] pb-4" aria-label="steps">
              <span
                v-for="step in [1, 2, 3] as const"
                :key="step"
                class="text-sm leading-5"
                :class="uiStep === step ? 'font-medium text-[#191a1d]' : 'text-[#8f99aa]'"
              >
                {{ step }}. {{ stepLabels[step] }}
              </span>
            </nav>

            <!-- Step 1 -->
            <div v-show="uiStep === 1" class="mt-8 flex flex-col gap-6">
              <div class="flex flex-col gap-3">
                <label class="text-sm text-[#364153]">{{ t('merchantSettlement.settledType') }} *</label>
                <div class="flex flex-wrap gap-4">
                  <label
                    v-for="opt in settledTypeOptions"
                    :key="opt.value"
                    class="flex cursor-pointer items-center gap-2 text-sm text-[#191a1d]"
                  >
                    <input
                      v-model="form.settled_type"
                      type="radio"
                      class="field-radio"
                      :value="opt.value"
                    />
                    {{ opt.label }}
                  </label>
                </div>
              </div>

              <div class="flex flex-col gap-2">
                <label class="text-sm text-[#364153]">{{ t('merchantSettlement.merchantCategory') }}</label>
                <p class="rounded bg-[#f3f4f7] px-3 py-3 text-sm leading-5 text-[#4a5565]">
                  {{ t('merchantSettlement.categoryPending') }}
                </p>
              </div>
            </div>

            <!-- Step 2 -->
            <div v-show="uiStep === 2" class="mt-8 flex flex-col gap-8">
              <input
                v-model="form.merchant_name"
                class="field-input"
                :placeholder="t('merchantSettlement.merchantName')"
              />
              <input
                v-model="form.social_credit_code_id"
                class="field-input"
                maxlength="18"
                :placeholder="t('merchantSettlement.socialCredit')"
              />
              <input
                v-model="form.address"
                class="field-input"
                :placeholder="t('merchantSettlement.address')"
              />

              <div class="flex flex-col gap-4">
                <h3 class="text-base font-medium text-[#191a1d]">
                  {{ t('merchantSettlement.legalSection') }}
                </h3>
                <input
                  v-model="form.legal_name"
                  class="field-input"
                  :placeholder="t('merchantSettlement.legalName')"
                />
                <input
                  v-model="form.legal_cert_id"
                  class="field-input"
                  maxlength="18"
                  :placeholder="t('merchantSettlement.legalCertId')"
                />
                <input
                  v-model="form.legal_mobile"
                  type="tel"
                  class="field-input"
                  :placeholder="t('merchantSettlement.legalMobile')"
                />
              </div>

              <div class="flex flex-col gap-4">
                <h3 class="text-base font-medium text-[#191a1d]">
                  {{ t('merchantSettlement.contactSection') }}
                </h3>
                <input
                  v-model="form.contact_name"
                  class="field-input"
                  :placeholder="t('merchantSettlement.contactName')"
                />
                <input
                  v-model="form.contact_mobile"
                  type="tel"
                  class="field-input"
                  :placeholder="t('merchantSettlement.contactMobile')"
                />
              </div>

              <MerchantImageUpload
                v-model="form.license_url"
                required
                :label="t('merchantSettlement.license')"
              />
              <MerchantImageUpload
                v-model="form.legal_certid_front_url"
                required
                :label="t('merchantSettlement.legalCertFront')"
              />
              <MerchantImageUpload
                v-model="form.legal_cert_id_back_url"
                required
                :label="t('merchantSettlement.legalCertBack')"
              />
              <MerchantImageUpload
                v-model="form.bank_card_front_url"
                :label="t('merchantSettlement.bankCardOptional')"
              />
            </div>

            <!-- Step 3 预览 -->
            <div v-show="uiStep === 3" class="mt-8 flex flex-col gap-6">
              <p class="text-sm text-[#4a5565]">{{ t('merchantSettlement.previewHint') }}</p>
              <dl class="flex flex-col gap-4 text-sm text-[#191a1d]">
                <div v-for="row in previewRows" :key="row.label" class="flex flex-col gap-1 border-b border-[#f3f4f7] pb-3">
                  <dt class="text-[#8f99aa]">{{ row.label }}</dt>
                  <dd class="break-all">{{ row.value || '—' }}</dd>
                </div>
              </dl>
              <div class="flex flex-wrap gap-4">
                <img
                  v-if="form.license_url"
                  :src="form.license_url"
                  alt=""
                  class="h-24 w-24 object-cover"
                />
                <img
                  v-if="form.legal_certid_front_url"
                  :src="form.legal_certid_front_url"
                  alt=""
                  class="h-24 w-24 object-cover"
                />
                <img
                  v-if="form.legal_cert_id_back_url"
                  :src="form.legal_cert_id_back_url"
                  alt=""
                  class="h-24 w-24 object-cover"
                />
              </div>
            </div>

            <div class="mt-10 flex gap-4">
              <button
                v-if="uiStep > 1"
                type="button"
                class="btn-secondary flex-1"
                @click="goBack"
              >
                {{ t('merchantSettlement.prev') }}
              </button>
              <button
                v-if="uiStep < 3"
                type="button"
                class="btn-primary flex-1"
                @click="goNext"
              >
                {{ t('merchantSettlement.next') }}
              </button>
              <button
                v-else
                type="button"
                class="btn-primary flex-1"
                :disabled="submitting"
                @click="submitApplication"
              >
                {{ t('merchantSettlement.submit') }}
              </button>
            </div>
          </template>
        </template>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import MerchantImageUpload from '~/pages/merchant/components/MerchantImageUpload.vue'
import { useMerchantSettlement } from '~/composables/useMerchantSettlement'

definePageMeta({ layout: 'default' })

const { t } = useI18n()

const {
  loading,
  submitting,
  uiStep,
  baseSetting,
  form,
  auditResult,
  submitted,
  loginMobile,
  loginVcode,
  isMerchantLoggedIn,
  settledTypeOptions,
  bootstrap,
  login,
  logout,
  goNext,
  goBack,
  submitApplication,
} = useMerchantSettlement()

const stepLabels = computed(() => ({
  1: t('merchantSettlement.step1'),
  2: t('merchantSettlement.step2'),
  3: t('merchantSettlement.step3'),
}))

const previewRows = computed(() => {
  const settledLabel =
    settledTypeOptions.value.find((o) => o.value === form.value.settled_type)?.label ||
    form.value.settled_type
  return [
    { label: t('merchantSettlement.settledType'), value: settledLabel },
    { label: t('merchantSettlement.merchantName'), value: form.value.merchant_name },
    { label: t('merchantSettlement.socialCredit'), value: form.value.social_credit_code_id },
    { label: t('merchantSettlement.address'), value: form.value.address },
    { label: t('merchantSettlement.legalName'), value: form.value.legal_name },
    { label: t('merchantSettlement.legalCertId'), value: form.value.legal_cert_id },
    { label: t('merchantSettlement.legalMobile'), value: form.value.legal_mobile },
    { label: t('merchantSettlement.contactName'), value: form.value.contact_name },
    { label: t('merchantSettlement.contactMobile'), value: form.value.contact_mobile },
  ]
})

onMounted(() => {
  bootstrap()
})
</script>

<style scoped>
.field-input {
  height: 48px;
  width: 100%;
  background: #f3f4f7;
  border: none;
  padding: 0 12px;
  font-size: 14px;
  line-height: 20px;
  color: #191a1d;
  outline: none;
}

.field-input::placeholder {
  color: #8f99aa;
}

.field-radio {
  width: 16px;
  height: 16px;
  accent-color: #191a1d;
}

.btn-primary {
  height: 48px;
  background: #191a1d;
  color: #fff;
  font-size: 14px;
  font-weight: 500;
}

.btn-primary:disabled {
  opacity: 0.5;
}

.btn-secondary {
  height: 48px;
  border: 1px solid #191a1d;
  background: #fff;
  color: #191a1d;
  font-size: 14px;
}
</style>
