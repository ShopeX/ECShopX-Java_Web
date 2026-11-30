<template>
  <section v-if="steps.length > 0" class="w-full bg-[#f7f7f7] p-5" data-testid="order-presale-flow">
    <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-[30px]">
      <h2 class="shrink-0 font-['Noto_Sans_SC'] text-sm font-medium leading-normal text-[#080b08]">
        {{ t('ecx10653.flowTitle') }}
      </h2>

      <ol
        class="flex min-w-0 flex-wrap items-center gap-[20px]"
        :aria-label="t('ecx10653.flowTitle')"
      >
        <template v-for="(step, index) in steps" :key="`${step.title}-${index}`">
          <li v-if="index > 0" class="hidden items-center lg:flex" aria-hidden="true">
            <UIcon name="i-icon-park-outline:double-right" class="size-4 text-[#e4e4e4]" />
          </li>
          <li class="flex items-center gap-[15px]" :data-testid="`order-presale-step-${index}`">
            <span
              class="flex size-[43px] shrink-0 items-center justify-center rounded-full bg-white"
            >
              <UIcon :name="iconFor(index)" class="size-6 text-[#60615e]" aria-hidden="true" />
            </span>
            <span class="flex flex-col gap-[5px]">
              <span
                class="font-['Noto_Sans_SC'] text-[12.5px] font-medium leading-[1.35]"
                :class="stepLabelClass(step)"
              >
                {{ step.title }}
              </span>
              <span
                v-if="step.desc"
                class="font-['Noto_Sans_SC'] text-[12.5px] font-medium leading-[1.35] text-[#191a1d]"
              >
                {{ step.desc }}
              </span>
            </span>
          </li>
        </template>
      </ol>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { IPresaleFlowStep } from '~/types/api/presale'

interface Props {
  steps?: IPresaleFlowStep[]
}

const props = withDefaults(defineProps<Props>(), {
  steps: () => [],
})

const { t } = useI18n()

/** 与商详「预售商品说明」三步流程保持一致：付定金 → 付尾款 → 发货 */
const STEP_ICONS = [
  'i-icon-park-outline:deposit',
  'i-icon-park-outline:bank-card-one',
  'i-icon-park-outline:delivery',
] as const

const steps = computed(() => (Array.isArray(props.steps) ? props.steps : []))

function iconFor(index: number) {
  return STEP_ICONS[index] ?? STEP_ICONS[STEP_ICONS.length - 1]
}

/** 当前节点高亮，已完成/未开始节点为次级灰 */
function stepLabelClass(step: IPresaleFlowStep) {
  return step.status === 'active' ? 'text-[#191a1d]' : 'text-[#686868]'
}
</script>
