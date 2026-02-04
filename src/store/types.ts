/*
 * @Author: bbibinbings
 * @Date: 2025-12-24
 * @Description: Redux 状态类型定义（集中维护，方便在组件里获得类型提示）
 */

import type { AnyAction, Dispatch, Reducer } from "redux"
import type { ThunkDispatch } from "redux-thunk"

/**
 * 计数器模块的状态结构
 */
export type CounterState = {
  /** 当前计数值 */
  value: number
}

/**
 * 全局 RootState（用于 useSelector 的类型提示）
 *
 * 说明：本项目用 combineReducers({ counter })，因此 RootState 结构为 { counter: CounterState }
 */
export type RootState = {
  counter: CounterState
}

/**
 * Counter Action 类型定义
 *
 * 使用 discriminated union 模式，方便在 reducer 中使用
 */
export type CounterAction =
  | { type: "counter/increment" }
  | { type: "counter/decrement" }
  | { type: "counter/set"; payload: number }
  | { type: "counter/reset" }
  | { type: "counter/incrementByAmount"; payload: number }

/**
 * App Dispatch 类型（Redux store 的 dispatch 类型）
 *
 * 用于组件中获得 dispatch 的类型提示，支持 thunk 和普通 action
 */
export type AppDispatch = ThunkDispatch<RootState, unknown, AnyAction> & Dispatch<AnyAction>

/**
 * Reducer Map 类型
 *
 * 用于自动收集 reducer 的类型提示
 */
export type ReducerMap = Record<string, Reducer>
