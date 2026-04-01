/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: useDialog Hook 类型定义
 */

export interface UseDialogResult<T = unknown> {
  visible: boolean
  payload: T | null
  open: (payload?: T) => void
  close: () => void
  toggle: () => void
  setPayload: (payload: T | null) => void
  reset: () => void
}
