<template>
  <div class="w-full bg-white">
    <div class="mx-auto w-full max-w-[1080px] px-4 pb-2 pt-2 md:px-0 md:pt-8">
      <p
        v-if="loading && !baseSetting"
        class="py-16 text-center text-[14px] leading-5 text-[#4a5565]"
      >
        {{ t('merchantSettlement.loading') }}
      </p>

      <template v-else>
        <!-- 未登录：入驻账号验证（商家 JWT，与站点会员 token 分离） -->
        <section
          v-if="!isMerchantLoggedIn"
          class="mx-auto flex w-full max-w-[672px] flex-col gap-6 py-4 md:border md:border-[#e5e5e5] md:px-[30px] md:py-[20px]"
        >
          <div class="flex flex-col gap-2">
            <h1 class="text-[14px] font-bold leading-5 text-[#191a1d]">
              {{ t('merchantSettlement.loginTitle') }}
            </h1>
            <p class="text-[12px] leading-4 text-[#8f99aa]">
              {{ t('merchantSettlement.loginHint') }}
            </p>
          </div>
          <div class="flex flex-col gap-5">
            <MerchantField
              v-model="loginMobile"
              type="tel"
              required
              :label="t('merchantSettlement.mobile')"
              :placeholder="t('merchantSettlement.mobilePlaceholder')"
            />
            <div class="flex flex-col gap-2">
              <div class="flex items-center gap-[3px] text-[14px] leading-5">
                <span class="shrink-0 text-[#d0112f]">*</span>
                <span class="truncate text-[#4a5565]">{{ t('merchantSettlement.captcha') }}</span>
              </div>
              <div class="flex items-center gap-3">
                <input
                  v-model="loginCaptcha"
                  type="text"
                  class="h-[42px] min-w-0 flex-1 border border-[#8f99aa] bg-white px-[14px] text-[14px] leading-5 text-[#191a1d] outline-none placeholder:text-[#8f99aa] focus:border-[#191a1d]"
                  :placeholder="t('merchantSettlement.captchaPlaceholder')"
                />
                <button
                  type="button"
                  class="h-[42px] w-[101px] shrink-0 overflow-hidden border border-[#e5e5e5] bg-[#f8fafc] disabled:opacity-60"
                  :disabled="captchaLoading"
                  @click="refreshMerchantCaptcha"
                >
                  <img
                    v-if="captcha?.imageData"
                    :src="captcha.imageData"
                    :alt="t('merchantSettlement.captcha')"
                    class="h-full w-full object-contain"
                  />
                  <span
                    v-else
                    class="flex h-full w-full items-center justify-center px-2 text-[12px] text-[#4a5565]"
                  >
                    {{ captchaLoading ? t('a3f7c9d1.sending') : t('a3f7c9d1.getCode') }}
                  </span>
                </button>
              </div>
            </div>
            <div class="flex flex-col gap-2">
              <div class="flex items-center gap-[3px] text-[14px] leading-5">
                <span class="shrink-0 text-[#d0112f]">*</span>
                <span class="truncate text-[#4a5565]">{{ t('merchantSettlement.vcode') }}</span>
              </div>
              <div class="flex items-center gap-3">
                <input
                  v-model="loginVcode"
                  type="text"
                  class="h-[42px] min-w-0 flex-1 border border-[#8f99aa] bg-white px-[14px] text-[14px] leading-5 text-[#191a1d] outline-none placeholder:text-[#8f99aa] focus:border-[#191a1d]"
                  :placeholder="t('merchantSettlement.vcodePlaceholder')"
                />
                <button
                  type="button"
                  class="h-[42px] shrink-0 whitespace-nowrap px-3 text-[14px] font-medium leading-5 text-[#191a1d] disabled:cursor-not-allowed disabled:opacity-50"
                  :disabled="!canSend || isSending"
                  @click="sendLoginCode"
                >
                  <template v-if="isSending">{{ t('a3f7c9d1.sending') }}</template>
                  <template v-else-if="countdown > 0">
                    {{ t('a3f7c9d1.countdown', { count: countdown }) }}
                  </template>
                  <template v-else>{{ t('a3f7c9d1.getCode') }}</template>
                </button>
              </div>
            </div>
            <button
              type="button"
              class="merchant-btn-primary h-[42px] w-full md:w-auto"
              :disabled="loading"
              @click="login"
            >
              {{ t('merchantSettlement.login') }}
            </button>
          </div>
        </section>

        <!-- 提交完成 -->
        <section
          v-else-if="submitted"
          class="mx-auto flex w-full max-w-[672px] flex-col items-center gap-3 py-10 text-center md:border md:border-[#e5e5e5] md:px-[30px] md:py-[40px]"
        >
          <UIcon name="i-heroicons-check-circle" class="size-12 text-[#191a1d]" />
          <p class="text-[14px] font-bold leading-5 text-[#191a1d]">
            {{ t('merchantSettlement.submittedTitle') }}
          </p>
          <p class="text-[12px] leading-4 text-[#8f99aa]">
            {{ t('merchantSettlement.submittedHint') }}
          </p>
        </section>

        <template v-else>
          <div class="mb-4 flex items-center justify-between md:mb-6">
            <p class="truncate text-[12px] leading-4 text-[#8f99aa]">
              {{ loginMobile || '—' }}
            </p>
            <button
              type="button"
              class="shrink-0 text-[12px] leading-4 text-[#4a5565] underline underline-offset-2"
              @click="logout"
            >
              {{ t('merchantSettlement.logout') }}
            </button>
          </div>

          <MerchantStepNav
            :current="uiStep"
            :steps="stepItems"
            :aria-label="t('merchantSettlement.pageTitle')"
          />

          <!-- 步骤一：商户类目 / 商户类型 / 入驻须知 -->
          <div
            v-show="uiStep === 1"
            class="md:border md:border-[#e5e5e5] md:px-[30px] md:py-[20px]"
          >
            <div class="flex flex-col gap-5 py-4 md:max-w-[672px] md:gap-[30px] md:py-0">
              <div class="flex flex-col gap-2">
                <div class="flex items-center gap-[3px] text-[14px] leading-5">
                  <span class="shrink-0 text-[#d0112f]">*</span>
                  <span class="font-bold text-[#364153]">
                    {{ t('merchantSettlement.categoryLabel') }}
                  </span>
                </div>
                <p class="text-[12px] leading-4 text-[#8f99aa]">
                  {{ t('merchantSettlement.categoryHint') }}
                </p>
                <MerchantCategoryCascader
                  v-if="categoryTree.length"
                  :tree="categoryTree"
                  :selection="form.main_category_selection"
                  :selected-label="selectedCategoryLabel"
                  :empty-text="t('merchantSettlement.categoryEmpty')"
                  :no-level3-text="t('merchantSettlement.categoryNoLevel3')"
                  :partial-text="t('merchantSettlement.categoryPartial')"
                  :selected-prefix="t('merchantSettlement.categorySelectedPrefix')"
                  @toggle-level2="toggleLevel2"
                  @toggle-level3="toggleLevel3"
                />
                <p v-else class="text-[12px] leading-4 text-[#8f99aa]">
                  {{ t('merchantSettlement.categoryEmpty') }}
                </p>
              </div>

              <div class="flex flex-col gap-2">
                <div class="flex items-center gap-[3px] text-[14px] leading-5">
                  <span class="shrink-0 text-[#d0112f]">*</span>
                  <span class="font-bold text-[#364153]">
                    {{ t('merchantSettlement.merchantTypeLabel') }}
                  </span>
                </div>
                <div class="flex items-center gap-6 py-1">
                  <MerchantCheckbox
                    v-for="option in settledTypeOptions"
                    :key="option.value"
                    :checked="form.settled_type === option.value"
                    @toggle="form.settled_type = option.value"
                  >
                    {{ option.label }}
                  </MerchantCheckbox>
                </div>
              </div>

              <div class="flex flex-col gap-2 md:w-[396px]">
                <span class="text-[14px] font-bold leading-5 text-[#364153]">
                  {{ t('merchantSettlement.noticeTitle') }}
                </span>
                <p class="text-[12px] leading-5 text-[#364153]">
                  {{ t('merchantSettlement.noticeDesc') }}
                </p>
                <div class="py-1">
                  <MerchantCheckbox
                    :checked="form.agreement_accepted"
                    @toggle="form.agreement_accepted = !form.agreement_accepted"
                  >
                    <!-- prettier-ignore -->
                    <span>{{ t('merchantSettlement.agreementPrefix') }}<button type="button" class="text-[#364153] underline underline-offset-1" @click.stop="agreementVisible = true">{{ t('merchantSettlement.agreementLink') }}</button>{{ t('merchantSettlement.agreementSuffix') }}</span>
                  </MerchantCheckbox>
                </div>
              </div>
            </div>
          </div>

          <!-- 步骤二：填写企业信息 -->
          <div
            v-show="uiStep === 2"
            class="md:border md:border-[#e5e5e5] md:px-[30px] md:py-[20px]"
          >
            <MerchantSection :label="t('merchantSettlement.sectionLicense')">
              <MerchantImageUpload
                v-model="form.license_url"
                required
                kind="license"
                :label="t('merchantSettlement.licenseLabel')"
                :hint="t('merchantSettlement.licenseHint')"
                :note="t('merchantSettlement.uploadNote')"
              />
              <div class="merchant-field-grid">
                <MerchantField
                  v-model="form.social_credit_code_id"
                  required
                  :maxlength="18"
                  :label="t('merchantSettlement.socialCreditLabel')"
                  :placeholder="t('merchantSettlement.socialCreditPlaceholder')"
                />
                <MerchantField
                  v-model="form.merchant_name"
                  required
                  :label="t('merchantSettlement.companyNameLabel')"
                  :placeholder="t('merchantSettlement.companyNamePlaceholder')"
                />
                <MerchantField
                  v-model="form.registered_address"
                  required
                  :label="t('merchantSettlement.registeredAddressLabel')"
                  :placeholder="t('merchantSettlement.registeredAddressPlaceholder')"
                />
                <MerchantField
                  v-model="form.legal_name"
                  required
                  :label="t('merchantSettlement.legalNameLabel')"
                  :placeholder="t('merchantSettlement.legalNamePlaceholder')"
                />
              </div>
            </MerchantSection>

            <MerchantSection :label="t('merchantSettlement.sectionLegal')">
              <div class="flex flex-col gap-2">
                <div class="flex items-center gap-[3px] text-[14px] leading-5">
                  <span class="shrink-0 text-[#d0112f]">*</span>
                  <span class="text-[#4a5565]">{{ t('merchantSettlement.idCardLabel') }}</span>
                </div>
                <div class="flex flex-col gap-4 md:flex-row md:gap-5">
                  <MerchantImageUpload
                    v-model="form.legal_certid_front_url"
                    kind="id-front"
                    :hint="t('merchantSettlement.idFront')"
                  />
                  <MerchantImageUpload
                    v-model="form.legal_cert_id_back_url"
                    kind="id-back"
                    :hint="t('merchantSettlement.idBack')"
                  />
                </div>
                <p class="whitespace-pre-line text-[12px] leading-4 text-[#8f99aa]">
                  {{ t('merchantSettlement.uploadNote') }}
                </p>
              </div>
              <div class="merchant-field-grid">
                <MerchantField
                  v-model="form.legal_cert_id"
                  required
                  :maxlength="18"
                  :label="t('merchantSettlement.legalCertIdLabel')"
                  :placeholder="t('merchantSettlement.legalCertIdPlaceholder')"
                />
                <MerchantField
                  v-model="form.legal_mobile"
                  type="tel"
                  required
                  :label="t('merchantSettlement.legalMobileLabel')"
                  :placeholder="t('merchantSettlement.legalMobilePlaceholder')"
                />
              </div>
            </MerchantSection>

            <MerchantSection :label="t('merchantSettlement.sectionContact')">
              <div class="merchant-field-grid">
                <MerchantField
                  v-model="form.contact_name"
                  required
                  :label="t('merchantSettlement.contactNameLabel')"
                  :placeholder="t('merchantSettlement.contactNamePlaceholder')"
                />
                <MerchantField
                  v-model="form.contact_mobile"
                  type="tel"
                  required
                  :label="t('merchantSettlement.contactMobileLabel')"
                  :placeholder="t('merchantSettlement.contactMobilePlaceholder')"
                />
              </div>
            </MerchantSection>

            <MerchantSection :label="t('merchantSettlement.sectionBank')">
              <MerchantImageUpload
                v-model="form.bank_card_front_url"
                required
                kind="bank"
                :label="t('merchantSettlement.bankCardLabel')"
                :hint="t('merchantSettlement.bankCardHint')"
                :note="t('merchantSettlement.uploadNote')"
              />
              <div class="flex flex-col gap-2">
                <div class="flex items-center gap-[3px] text-[14px] leading-5">
                  <span class="shrink-0 text-[#d0112f]">*</span>
                  <span class="text-[#4a5565]">{{ t('merchantSettlement.accountTypeLabel') }}</span>
                </div>
                <div class="flex items-center gap-6 py-1">
                  <MerchantCheckbox
                    v-for="option in accountTypeOptions"
                    :key="option.value"
                    :checked="form.bank_account_type === option.value"
                    @toggle="form.bank_account_type = option.value"
                  >
                    {{ option.label }}
                  </MerchantCheckbox>
                </div>
              </div>
              <div class="flex flex-col gap-5 md:flex-row">
                <MerchantField
                  class="md:!w-[200px]"
                  v-model="form.bank_name"
                  kind="select"
                  required
                  :options="bankSelectOptions"
                  :label="t('merchantSettlement.bankNameLabel')"
                  :placeholder="t('merchantSettlement.bankNamePlaceholder')"
                />
                <MerchantField
                  class="md:!w-[395px]"
                  v-model="form.bank_account"
                  required
                  :label="t('merchantSettlement.bankAccountLabel')"
                  :placeholder="t('merchantSettlement.bankAccountPlaceholder')"
                />
              </div>
            </MerchantSection>
          </div>

          <!-- 步骤三：预览并提交审核 -->
          <div
            v-show="uiStep === 3"
            class="md:border md:border-[#e5e5e5] md:px-[30px] md:py-[20px]"
          >
            <MerchantSection :label="t('merchantSettlement.categoryLabel')">
              <MerchantPreviewField
                :label="t('merchantSettlement.categoryLabel')"
                :value="selectedCategoryLabel"
              />
              <MerchantPreviewField
                :label="t('merchantSettlement.merchantTypeLabel')"
                :value="
                  settledTypeOptions.find((o) => o.value === form.settled_type)?.label ||
                  form.settled_type
                "
              />
            </MerchantSection>

            <MerchantSection :label="t('merchantSettlement.sectionLicense')">
              <div class="flex flex-col gap-2">
                <span class="text-[14px] leading-5 text-[#4a5565]">
                  {{ t('merchantSettlement.licenseLabel') }}
                </span>
                <img
                  v-if="form.license_url"
                  :src="form.license_url"
                  alt=""
                  class="h-[113px] w-[160px] border border-[#e5e5e5] object-cover"
                />
              </div>
              <div class="merchant-field-grid">
                <MerchantPreviewField
                  :label="t('merchantSettlement.socialCreditLabel')"
                  :value="form.social_credit_code_id"
                />
                <MerchantPreviewField
                  :label="t('merchantSettlement.companyNameLabel')"
                  :value="form.merchant_name"
                />
                <MerchantPreviewField
                  :label="t('merchantSettlement.registeredAddressLabel')"
                  :value="form.registered_address"
                />
                <MerchantPreviewField
                  :label="t('merchantSettlement.legalNameLabel')"
                  :value="form.legal_name"
                />
              </div>
            </MerchantSection>

            <MerchantSection :label="t('merchantSettlement.sectionLegal')">
              <div class="flex flex-col gap-2">
                <span class="text-[14px] leading-5 text-[#4a5565]">
                  {{ t('merchantSettlement.idCardLabel') }}
                </span>
                <div class="flex flex-wrap gap-5">
                  <img
                    v-if="form.legal_certid_front_url"
                    :src="form.legal_certid_front_url"
                    alt=""
                    class="h-[113px] w-[160px] border border-[#e5e5e5] object-cover"
                  />
                  <img
                    v-if="form.legal_cert_id_back_url"
                    :src="form.legal_cert_id_back_url"
                    alt=""
                    class="h-[113px] w-[160px] border border-[#e5e5e5] object-cover"
                  />
                </div>
              </div>
              <div class="merchant-field-grid">
                <MerchantPreviewField
                  :label="t('merchantSettlement.legalCertIdLabel')"
                  :value="form.legal_cert_id"
                />
                <MerchantPreviewField
                  :label="t('merchantSettlement.legalMobileLabel')"
                  :value="form.legal_mobile"
                />
              </div>
            </MerchantSection>

            <MerchantSection :label="t('merchantSettlement.sectionContact')">
              <div class="merchant-field-grid">
                <MerchantPreviewField
                  :label="t('merchantSettlement.contactNameLabel')"
                  :value="form.contact_name"
                />
                <MerchantPreviewField
                  :label="t('merchantSettlement.contactMobileLabel')"
                  :value="form.contact_mobile"
                />
              </div>
            </MerchantSection>

            <MerchantSection :label="t('merchantSettlement.sectionBank')">
              <div class="flex flex-col gap-2">
                <span class="text-[14px] leading-5 text-[#4a5565]">
                  {{ t('merchantSettlement.bankCardLabel') }}
                </span>
                <img
                  v-if="form.bank_card_front_url"
                  :src="form.bank_card_front_url"
                  alt=""
                  class="h-[110px] w-[201px] border border-[#e5e5e5] object-cover"
                />
              </div>
              <MerchantPreviewField
                :label="t('merchantSettlement.accountTypeLabel')"
                :value="accountTypeLabel"
              />
              <div class="flex flex-col gap-5 md:flex-row">
                <MerchantPreviewField
                  class="md:!w-[64px]"
                  :label="t('merchantSettlement.bankCardBankLabel')"
                  :value="form.bank_name"
                />
                <MerchantPreviewField
                  class="md:!w-[395px]"
                  :label="t('merchantSettlement.bankAccountLabel')"
                  :value="form.bank_account"
                />
              </div>
            </MerchantSection>
          </div>

          <!-- 操作区：移动端吸底 -->
          <div
            class="sticky bottom-0 z-10 -mx-4 mt-3 flex gap-4 border-t border-[#e5e5e5] bg-white px-4 py-4 md:static md:mx-0 md:mt-[10px] md:justify-center md:border-0 md:py-[21px]"
          >
            <button
              v-if="uiStep > 1"
              type="button"
              class="merchant-btn-secondary h-[50px] flex-1 md:w-[126px] md:flex-none"
              @click="goBack"
            >
              {{ t('merchantSettlement.prev') }}
            </button>
            <button
              v-if="uiStep < 3"
              type="button"
              class="merchant-btn-primary h-[50px] flex-1 md:w-[100px] md:flex-none"
              @click="goNext"
            >
              {{ t('merchantSettlement.next') }}
            </button>
            <button
              v-else
              type="button"
              class="merchant-btn-primary h-[50px] flex-1 md:w-[112px] md:flex-none"
              :disabled="submitting"
              @click="requestSubmit"
            >
              {{ t('merchantSettlement.submit') }}
            </button>
          </div>
        </template>
      </template>
    </div>

    <!-- 提交二次确认 -->
    <ECModal
      v-model="confirmVisible"
      :title="t('merchantSettlement.confirmTitle')"
      :content="t('merchantSettlement.confirmBody')"
      :confirm-text="t('merchantSettlement.confirm')"
      :cancel-text="t('merchantSettlement.cancel')"
      @confirm="submitApplication"
      @cancel="confirmVisible = false"
      @close="confirmVisible = false"
    />

    <!-- 入驻条件及说明 -->
    <ECModal
      v-model="agreementVisible"
      :title="t('merchantSettlement.agreementLink')"
      :show-confirm="false"
      :cancel-text="t('merchantSettlement.close')"
      :width="640"
      @cancel="agreementVisible = false"
      @close="agreementVisible = false"
    >
      <div
        class="merchant-agreement text-[14px] leading-6 text-[#4a5565]"
        v-html="baseSetting?.content || t('merchantSettlement.noticeDesc')"
      />
    </ECModal>
  </div>
</template>

<script setup lang="ts">
import MerchantCategoryCascader from '~/pages/merchant/components/MerchantCategoryCascader.vue'
import MerchantCheckbox from '~/pages/merchant/components/MerchantCheckbox.vue'
import MerchantField from '~/pages/merchant/components/MerchantField.vue'
import MerchantImageUpload from '~/pages/merchant/components/MerchantImageUpload.vue'
import MerchantPreviewField from '~/pages/merchant/components/MerchantPreviewField.vue'
import MerchantSection from '~/pages/merchant/components/MerchantSection.vue'
import MerchantStepNav from '~/pages/merchant/components/MerchantStepNav.vue'
import { useMerchantSettlement } from '~/composables/useMerchantSettlement'

definePageMeta({ layout: 'default' })

const { t } = useI18n()

const {
  loading,
  submitting,
  uiStep,
  baseSetting,
  categoryTree,
  selectedCategoryLabel,
  form,
  submitted,
  confirmVisible,
  agreementVisible,
  loginMobile,
  loginCaptcha,
  loginVcode,
  isMerchantLoggedIn,
  captcha,
  captchaLoading,
  countdown,
  isSending,
  canSend,
  settledTypeOptions,
  accountTypeOptions,
  bankOptions,
  bootstrap,
  refreshMerchantCaptcha,
  sendLoginCode,
  login,
  logout,
  toggleLevel2,
  toggleLevel3,
  goNext,
  goBack,
  requestSubmit,
  submitApplication,
} = useMerchantSettlement()

const stepItems = computed(() => [
  { index: 1, label: t('merchantSettlement.step1') },
  { index: 2, label: t('merchantSettlement.step2') },
  { index: 3, label: t('merchantSettlement.step3') },
])

const bankSelectOptions = computed(() => bankOptions.map((name) => ({ value: name, label: name })))

const accountTypeLabel = computed(
  () => accountTypeOptions.value.find((o) => o.value === form.value.bank_account_type)?.label || ''
)

onMounted(() => {
  bootstrap()
})
</script>

<style scoped>
.merchant-field-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 20px;
}

@media (min-width: 768px) {
  .merchant-field-grid {
    grid-template-columns: repeat(2, minmax(0, 395px));
  }
}

.merchant-btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #0f0f10;
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
  padding: 0 24px;
}

.merchant-btn-primary:disabled {
  opacity: 0.5;
}

.merchant-btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #ffffff;
  color: #191a1d;
  border: 1px solid #0f0f10;
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
  padding: 0 24px;
}

@media (min-width: 768px) {
  .merchant-btn-primary,
  .merchant-btn-secondary {
    font-size: 12px;
    padding: 0 20px;
  }
}

.merchant-agreement :deep(p) {
  margin: 0 0 8px;
}

.merchant-agreement :deep(img) {
  max-width: 100%;
  height: auto;
}
</style>
