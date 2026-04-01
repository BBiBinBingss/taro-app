/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: Counter 模块统一入口
 *
 * 用途：
 * - 在保持模块化的前提下，只保留最必要的两个文件：`index.ts` 和 `types.ts`
 * - 通过默认导出接入自动注册中心
 */

import type { StoreModuleDefinition } from "../../types"

export type { CounterActions, CounterState, CounterStore } from "./types"

import type { CounterStore } from "./types"
import { create } from "zustand"

/** Counter 初始状态。 */
export const counterInitialState = {
  value: 0
}

/** 简单的延时工具，用于模拟异步动作。 */
const wait = (delay: number) =>
  new Promise<void>(resolve => {
    setTimeout(resolve, delay)
  })

/**
 * Counter 对应的 Zustand Store。
 *
 * 说明：
 * - 所有状态更新都通过 `set` 完成
 * - 异步方法通过 `get()` 复用同步动作，避免重复逻辑
 * - 不依赖 React Provider，因此可以在任何地方直接读取快照
 */
export const useCounterStore = create<CounterStore>((set, get) => ({
  ...counterInitialState,
  increment: () => set(state => ({ value: state.value + 1 })),
  decrement: () => set(state => ({ value: state.value - 1 })),
  set: value => set({ value }),
  reset: () => set(counterInitialState),
  incrementByAmount: amount => set(state => ({ value: state.value + amount })),
  incrementAsync: async (delay = 1000) => {
    await wait(delay)
    get().increment()
  },
  decrementAsync: async (delay = 1000) => {
    await wait(delay)
    get().decrement()
  }
}))

/**
 * 组件外部可直接调用的动作集合。
 *
 * 适用场景：
 * - 工具函数
 * - 非 React 环境
 * - 事件总线/路由守卫等组件外逻辑
 */
export const counterActions = {
  increment: () => useCounterStore.getState().increment(),
  decrement: () => useCounterStore.getState().decrement(),
  set: (value: number) => useCounterStore.getState().set(value),
  reset: () => useCounterStore.getState().reset(),
  incrementByAmount: (amount: number) => useCounterStore.getState().incrementByAmount(amount),
  incrementAsync: (delay?: number) => useCounterStore.getState().incrementAsync(delay),
  decrementAsync: (delay?: number) => useCounterStore.getState().decrementAsync(delay)
}

/** 只读取计数值的便捷 Hook。 */
export const useCounterValue = () => useCounterStore(state => state.value)

/**
 * 读取常用动作的便捷 Hook。
 *
 * 返回对象内部都是稳定的方法引用，方便页面直接解构使用。
 */
export const useCounterActions = () => {
  const increment = useCounterStore(state => state.increment)
  const decrement = useCounterStore(state => state.decrement)
  const set = useCounterStore(state => state.set)
  const reset = useCounterStore(state => state.reset)
  const incrementByAmount = useCounterStore(state => state.incrementByAmount)
  const incrementAsync = useCounterStore(state => state.incrementAsync)
  const decrementAsync = useCounterStore(state => state.decrementAsync)

  return {
    increment,
    decrement,
    set,
    reset,
    incrementByAmount,
    incrementAsync,
    decrementAsync
  }
}

/** 模块默认导出：供自动注册中心识别。 */
const counterStore: StoreModuleDefinition<CounterStore> = {
  name: "counter",
  useStore: useCounterStore
}

export default counterStore
