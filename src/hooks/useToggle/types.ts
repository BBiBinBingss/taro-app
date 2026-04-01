/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: useToggle Hook 类型定义
 */

export interface UseToggleResult<T extends boolean | any = boolean> {
  state: T
  toggle: () => void
  setTrue: () => void
  setFalse: () => void
  set: (value: T) => void
}
