/*
 * @Author: bbibinbings
 * @Date: 2025-12-24
 * @LastEditors: bbibinbings
 * @LastEditTime: 2026-02-04 00:00:00
 * @FilePath: /taro-app/src/store/reducers/counter.ts
 * @Description: Counter 模块 - 使用现代化 Redux 模式
 */

import type { CounterState, CounterAction } from "@/types"

/** Action 类型常量 - 使用模块名/动作名格式 */
const ACTION_TYPES = {
  INCREMENT: "counter/increment",
  DECREMENT: "counter/decrement",
  SET: "counter/set",
  RESET: "counter/reset",
  INCREMENT_BY_AMOUNT: "counter/incrementByAmount"
} as const

/** 初始状态 */
const initialState: CounterState = {
  value: 0
}

/**
 * Counter Reducer - 纯函数,处理状态更新
 */
export default function counterReducer(state: CounterState = initialState, action: CounterAction): CounterState {
  switch (action.type) {
    case ACTION_TYPES.INCREMENT:
      return { ...state, value: state.value + 1 }

    case ACTION_TYPES.DECREMENT:
      return { ...state, value: state.value - 1 }

    case ACTION_TYPES.SET:
      return { ...state, value: action.payload }

    case ACTION_TYPES.RESET:
      return initialState

    case ACTION_TYPES.INCREMENT_BY_AMOUNT:
      return { ...state, value: state.value + action.payload }

    default:
      return state
  }
}

/**
 * Action Creators - 创建标准化的 action
 */
export const counterActions = {
  /** 递增 +1 */
  increment: () => ({ type: ACTION_TYPES.INCREMENT }) as const,

  /** 递减 -1 */
  decrement: () => ({ type: ACTION_TYPES.DECREMENT }) as const,

  /** 设置为指定值 */
  set: (value: number) => ({ type: ACTION_TYPES.SET, payload: value }) as const,

  /** 重置为初始值 */
  reset: () => ({ type: ACTION_TYPES.RESET }) as const,

  /** 增加指定数量 */
  incrementByAmount: (amount: number) => ({ type: ACTION_TYPES.INCREMENT_BY_AMOUNT, payload: amount }) as const
}

/**
 * 异步 Action - 支持 Thunk 中间件
 */
export const counterAsyncActions = {
  /** 延迟递增 */
  incrementAsync:
    (delay = 1000) =>
    (dispatch: any) => {
      setTimeout(() => {
        dispatch(counterActions.increment())
      }, delay)
    },

  /** 延迟递减 */
  decrementAsync:
    (delay = 1000) =>
    (dispatch: any) => {
      setTimeout(() => {
        dispatch(counterActions.decrement())
      }, delay)
    }
}

/** 导出 Action 类型用于类型推断 */
export { ACTION_TYPES as COUNTER_ACTION_TYPES }
