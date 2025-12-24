/*
 * @Author: bbibinbings
 * @Date: 2025-12-24
 * @Description: counter 模块 reducer + action（最小示例，方便验证 Redux 已接入）
 */

import type { CounterState } from "../types"

/** action 类型常量：建议使用“模块名/动作名”的形式，避免冲突 */
export const COUNTER_INCREMENT = "counter/increment" as const
export const COUNTER_DECREMENT = "counter/decrement" as const
export const COUNTER_SET = "counter/set" as const

export type CounterAction =
  | { type: typeof COUNTER_INCREMENT; payload?: number }
  | { type: typeof COUNTER_DECREMENT; payload?: number }
  | { type: typeof COUNTER_SET; payload: number }

/** 初始状态 */
const initialState: CounterState = {
  value: 0
}

/**
 * reducer：纯函数，根据 action 计算新状态
 */
export default function counterReducer(state: CounterState = initialState, action: CounterAction): CounterState {
  switch (action.type) {
    case COUNTER_INCREMENT:
      return { value: state.value + (action.payload ?? 1) }
    case COUNTER_DECREMENT:
      return { value: state.value - (action.payload ?? 1) }
    case COUNTER_SET:
      return { value: action.payload }
    default:
      return state
  }
}

export const counterActions = {
  /** +step（默认 +1） */
  increment: (step = 1): CounterAction => ({ type: COUNTER_INCREMENT, payload: step }),
  /** -step（默认 -1） */
  decrement: (step = 1): CounterAction => ({ type: COUNTER_DECREMENT, payload: step }),
  /** 设置为指定值 */
  set: (value: number): CounterAction => ({ type: COUNTER_SET, payload: value })
}
