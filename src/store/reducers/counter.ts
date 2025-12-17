/*
 * @Author: bbibinbings
 * @Date: 2025-12-16 16:39:31
 * @LastEditors: bbibinbings
 * @LastEditTime: 2025-12-16 16:39:45
 * @FilePath: /taro-app/src/store/reducers/counter.ts
 * @Description:
 */
// counter reducer 示例
import { AnyAction } from "redux"

export interface CounterState {
  num: number
}

const INITIAL_STATE: CounterState = {
  num: 0
}

export default function counter(state = INITIAL_STATE, action: AnyAction): CounterState {
  switch (action.type) {
    case "INCREMENT":
      return {
        ...state,
        num: state.num + 1
      }
    case "DECREMENT":
      return {
        ...state,
        num: state.num - 1
      }
    default:
      return state
  }
}
