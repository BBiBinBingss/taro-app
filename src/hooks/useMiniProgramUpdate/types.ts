/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: useMiniProgramUpdate Hook 类型定义
 */

export interface MiniProgramUpdateInfo {
  hasNewVersion: boolean
  forceUpdate: boolean
  description?: string
}

export interface UseMiniProgramUpdateResult {
  updateInfo: MiniProgramUpdateInfo | null
  loading: boolean
  checkUpdate: () => Promise<void>
  triggerUpdate: () => void
}
