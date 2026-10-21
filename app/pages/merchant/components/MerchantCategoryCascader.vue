<template>
  <div class="flex w-full flex-col gap-2 md:max-w-[672px]">
    <div
      class="grid max-h-[280px] grid-cols-1 overflow-hidden border border-[#e5e5e5] md:grid-cols-3"
    >
      <!-- 一级：仅导航 -->
      <div class="min-h-0 overflow-y-auto border-b border-[#e5e5e5] md:border-b-0 md:border-r">
        <button
          v-for="node in tree"
          :key="`l1-${node.category_id}`"
          type="button"
          class="flex w-full items-center justify-between px-3 py-2.5 text-left text-[13px] leading-5"
          :class="
            activeL1Id === node.category_id
              ? 'bg-[#f3f4f7] font-medium text-[#191a1d]'
              : 'text-[#4a5565] hover:bg-[#fafafa]'
          "
          @click="selectL1(node)"
        >
          <span class="truncate">{{ node.category_name }}</span>
          <UIcon
            v-if="node.children?.length"
            name="i-heroicons-chevron-right"
            class="size-3.5 shrink-0 text-[#8f99aa]"
          />
        </button>
        <p v-if="!tree.length" class="px-3 py-4 text-[12px] text-[#8f99aa]">
          {{ emptyText }}
        </p>
      </div>

      <!-- 二级：勾选（有三级时默认全选三级） -->
      <div class="min-h-0 overflow-y-auto border-b border-[#e5e5e5] md:border-b-0 md:border-r">
        <div
          v-for="node in level2Nodes"
          :key="`l2-${node.category_id}`"
          class="flex w-full items-center gap-2 px-3 py-2.5"
          :class="activeL2Id === node.category_id ? 'bg-[#f3f4f7]' : 'hover:bg-[#fafafa]'"
        >
          <MerchantCheckbox
            :checked="isLevel2FullySelected(selection, node)"
            @toggle="emit('toggle-level2', node)"
          />
          <button
            type="button"
            class="flex min-w-0 flex-1 items-center justify-between text-left text-[13px] leading-5"
            :class="
              activeL2Id === node.category_id ? 'font-medium text-[#191a1d]' : 'text-[#4a5565]'
            "
            @click="selectL2(node)"
          >
            <span class="truncate">
              {{ node.category_name }}
              <span
                v-if="isLevel2PartiallySelected(selection, node)"
                class="ml-1 text-[11px] text-[#8f99aa]"
              >
                {{ partialText }}
              </span>
            </span>
            <UIcon
              v-if="hasLevel3(node)"
              name="i-heroicons-chevron-right"
              class="size-3.5 shrink-0 text-[#8f99aa]"
            />
          </button>
        </div>
        <p v-if="activeL1Id && !level2Nodes.length" class="px-3 py-4 text-[12px] text-[#8f99aa]">
          {{ emptyText }}
        </p>
      </div>

      <!-- 三级：勾选 -->
      <div class="min-h-0 overflow-y-auto">
        <div
          v-for="node in level3Nodes"
          :key="`l3-${node.category_id}`"
          class="flex items-center gap-2 px-3 py-2.5 hover:bg-[#fafafa]"
        >
          <MerchantCheckbox
            :checked="isLevel3Selected(selection, node)"
            @toggle="emit('toggle-level3', node)"
          >
            {{ node.category_name }}
          </MerchantCheckbox>
        </div>
        <p
          v-if="activeL2Id && !level3Nodes.length"
          class="px-3 py-4 text-[12px] text-[#8f99aa]"
        >
          {{ noLevel3Text }}
        </p>
      </div>
    </div>

    <p v-if="selectedLabel" class="text-[12px] leading-4 text-[#4a5565]">
      {{ selectedPrefix }}{{ selectedLabel }}
    </p>
  </div>
</template>

<script setup lang="ts">
import MerchantCheckbox from '~/pages/merchant/components/MerchantCheckbox.vue'
import {
  isLevel2FullySelected,
  isLevel2PartiallySelected,
  isLevel3Selected,
} from '~/utils/merchantMainCategory'
import type {
  IMerchantCategoryNode,
  IMerchantMainCategorySelection,
} from '~/types/api/merchant'

const props = defineProps<{
  tree: IMerchantCategoryNode[]
  selection: IMerchantMainCategorySelection[]
  selectedLabel?: string
  emptyText?: string
  noLevel3Text?: string
  partialText?: string
  selectedPrefix?: string
}>()

const emit = defineEmits<{
  'toggle-level2': [node: IMerchantCategoryNode]
  'toggle-level3': [node: IMerchantCategoryNode]
}>()

const activeL1Id = ref<number | null>(null)
const activeL2Id = ref<number | null>(null)

const level2Nodes = computed(() => {
  const l1 = props.tree.find((node) => node.category_id === activeL1Id.value)
  return (l1?.children || []).filter((node) => node.category_level === 2)
})

const level3Nodes = computed(() => {
  const l2 = level2Nodes.value.find((node) => node.category_id === activeL2Id.value)
  return (l2?.children || []).filter((node) => node.category_level === 3)
})

function hasLevel3(node: IMerchantCategoryNode) {
  return (node.children || []).some((child) => child.category_level === 3)
}

function selectL1(node: IMerchantCategoryNode) {
  activeL1Id.value = node.category_id
  const firstL2 = (node.children || []).find((child) => child.category_level === 2)
  activeL2Id.value = firstL2?.category_id ?? null
}

function selectL2(node: IMerchantCategoryNode) {
  activeL2Id.value = node.category_id
}

watch(
  () => props.tree,
  (tree) => {
    if (!tree.length) {
      activeL1Id.value = null
      activeL2Id.value = null
      return
    }
    if (!activeL1Id.value || !tree.some((node) => node.category_id === activeL1Id.value)) {
      selectL1(tree[0]!)
    }
  },
  { immediate: true }
)
</script>
