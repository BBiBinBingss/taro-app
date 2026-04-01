/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: useAuthAction Hook 类型定义
 */

export interface UseAuthActionOptions {
  loginUrl?: string
  onUnauthed?: () => void | Promise<void>
  isAuthed?: () => boolean | Promise<boolean>
}
