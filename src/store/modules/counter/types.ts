/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: Counter 模块类型定义
 */

/** Counter 模块的状态结构。 */
export interface CounterState {
  value: number
}

/** Counter 模块对外暴露的方法。 */
export interface CounterActions {
  increment: () => void
  decrement: () => void
  set: (value: number) => void
  reset: () => void
  incrementByAmount: (amount: number) => void
  incrementAsync: (delay?: number) => Promise<void>
  decrementAsync: (delay?: number) => Promise<void>
}

/** Counter 完整 Store 结构。 */
export type CounterStore = CounterState & CounterActions
