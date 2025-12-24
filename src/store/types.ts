/*
 * @Author: bbibinbings
 * @Date: 2025-12-24
 * @Description: Redux 状态类型定义（集中维护，方便在组件里获得类型提示）
 */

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
