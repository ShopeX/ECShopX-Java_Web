/**
 * 会员任务中心（ECX-10435）+ 去完成分发（ECX-10430）
 * type_detail / 列表字段对齐 Admin + Apifox，不做映射层。
 */

import { memberTaskApiClient } from '~/infrastructure/http/clients/MemberTaskApiClient'
import type {
  IMemberTaskHistoryItem,
  IMemberTaskItem,
  IMemberTaskParticipationsData,
  MemberTaskUserStatus,
} from '~/types/memberTask'
import { logger } from '~/utils/log'

/** 与 Figma 历史弹层分页密度一致 */
const HISTORY_PAGE_SIZE = 5

function unwrapList(raw: any): IMemberTaskItem[] {
  const data = raw?.data ?? raw ?? {}
  return Array.isArray(data.list) ? (data.list as IMemberTaskItem[]) : []
}

function unwrapParticipations(raw: any): IMemberTaskParticipationsData {
  const data = raw?.data ?? raw ?? {}
  const list = Array.isArray(data.list) ? (data.list as IMemberTaskHistoryItem[]) : []
  const pageSize = Number(data.page_size) > 0 ? Number(data.page_size) : HISTORY_PAGE_SIZE
  const pageNo = Number(data.page_no) > 0 ? Number(data.page_no) : 1
  const totalCount = Number(data.total_count) >= 0 ? Number(data.total_count) : list.length
  return {
    list,
    page_no: pageNo,
    page_size: pageSize,
    total_count: totalCount,
  }
}

function toAbsoluteShareUrl(pathOrUrl: string): string {
  const raw = pathOrUrl.trim()
  if (!raw) return ''
  if (/^https?:\/\//i.test(raw)) return raw
  if (typeof window === 'undefined') return raw
  const path = raw.startsWith('/') ? raw : `/${raw}`
  return `${window.location.origin}${path}`
}

export function useMemberTasks() {
  const localePath = useLocalePath()
  const router = useRouter()
  const { t } = useI18n()
  const toast = useToastMessage()

  const tasks = ref<IMemberTaskItem[]>([])
  const loading = ref(false)
  const error = ref('')

  const historyOpen = ref(false)
  const historyList = ref<IMemberTaskHistoryItem[]>([])
  const historyLoading = ref(false)
  const historyPage = ref(1)
  const historyTotalPages = ref(1)

  async function loadTasks() {
    loading.value = true
    error.value = ''
    try {
      const raw = await memberTaskApiClient.getTaskList()
      tasks.value = unwrapList(raw)
    } catch (err) {
      logger.warn('[member-tasks] load list failed', err)
      tasks.value = []
      error.value = t('m10435.empty')
    } finally {
      loading.value = false
    }
  }

  async function loadHistory(page = 1) {
    historyLoading.value = true
    historyPage.value = page
    try {
      const raw = await memberTaskApiClient.getParticipations({
        page_no: page,
        page_size: HISTORY_PAGE_SIZE,
      })
      const data = unwrapParticipations(raw)
      historyList.value = data.list
      historyPage.value = data.page_no
      historyTotalPages.value = Math.max(1, Math.ceil(data.total_count / data.page_size))
    } catch (err) {
      logger.warn('[member-tasks] load history failed', err)
      historyList.value = []
      historyTotalPages.value = 1
    } finally {
      historyLoading.value = false
    }
  }

  function openHistory() {
    historyOpen.value = true
    void loadHistory(1)
  }

  function closeHistory() {
    historyOpen.value = false
  }

  function resolveJumpPath(task: IMemberTaskItem): string | null {
    const jump = task.jump_page?.trim()
    if (jump) {
      if (/^https?:\/\//i.test(jump)) return jump
      return localePath(jump.startsWith('/') ? jump : `/${jump}`)
    }

    switch (task.type_detail) {
      case 'sign_in':
        return localePath('/account/sign-in')
      case 'favorite':
        return localePath('/account/favorites')
      case 'profile':
        return localePath('/account')
      case 'first_order':
      case 'single_spend':
      case 'total_spend':
      case 'browse':
        return localePath('/collections')
      default:
        return null
    }
  }

  /**
   * 分享/邀请「去完成」：
   * - 有 share_jump_page 或 jump_page → 复制 path&参数，成功提示「复制成功」
   * - 都未配置 → 跳转首页
   */
  async function handleShareGoComplete(task: IMemberTaskItem) {
    const configured =
      task.share_jump_page?.trim() || task.jump_page?.trim() || ''

    if (!configured) {
      await router.push(localePath('/'))
      return
    }

    const clipboardText = toAbsoluteShareUrl(configured)
    if (!clipboardText) {
      toast.show(t('m10435.shareFailed'))
      return
    }

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(clipboardText)
        toast.show(t('m10435.shareCopied'))
        return
      }
    } catch (err) {
      logger.warn('[member-tasks] clipboard write failed', err)
    }
    toast.show(t('m10435.shareFailed'))
  }

  async function goComplete(task: IMemberTaskItem) {
    if (task.user_task_status !== 'todo') return

    if (task.type_detail === 'invite_register' || task.type_detail === 'share_order') {
      await handleShareGoComplete(task)
      return
    }

    const path = resolveJumpPath(task)
    if (!path) {
      await router.push(localePath('/'))
      return
    }
    if (/^https?:\/\//i.test(path)) {
      window.location.href = path
      return
    }
    await router.push(path)
  }

  function statusLabel(status: MemberTaskUserStatus) {
    if (status === 'pending_reward') return t('m10435.pendingReward')
    if (status === 'rewarded') return t('m10435.rewarded')
    if (status === 'reward_failed') return t('m10435.rewardFailed')
    return t('m10435.goComplete')
  }

  return {
    tasks,
    loading,
    error,
    historyOpen,
    historyList,
    historyLoading,
    historyPage,
    historyTotalPages,
    loadTasks,
    loadHistory,
    openHistory,
    closeHistory,
    goComplete,
    statusLabel,
  }
}
