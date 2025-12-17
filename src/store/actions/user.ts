/*
 * @Author: bbibinbings
 * @Date: 2025-12-17 09:32:05
 * @LastEditors: bbibinbings
 * @LastEditTime: 2025-12-17 09:32:23
 * @FilePath: /taro-app/src/store/actions/user.ts
 * @Description:
 */
// user 相关 action 创建函数
import { SET_USER, CLEAR_USER } from "../constants/user"

// 设置用户信息
export const setUser = (user: any) => ({ type: SET_USER, payload: user })
// 清空用户信息
export const clearUser = () => ({ type: CLEAR_USER })
