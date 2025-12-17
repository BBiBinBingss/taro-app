/*
 * @Author: bbibinbings
 * @Date: 2025-12-17 09:32:05
 * @LastEditors: bbibinbings
 * @LastEditTime: 2025-12-17 09:32:28
 * @FilePath: /taro-app/src/store/reducers/user.ts
 * @Description:
 */
import { AnyAction } from "redux"
import { SET_USER, CLEAR_USER } from "../constants/user"

export interface UserState {
  name: string
  email: string
}

const INITIAL_STATE: UserState = {
  name: "",
  email: ""
}

export default function user(state = INITIAL_STATE, action: AnyAction): UserState {
  switch (action.type) {
    case SET_USER:
      return {
        ...state,
        ...action.payload
      }
    case CLEAR_USER:
      return INITIAL_STATE
    default:
      return state
  }
}
