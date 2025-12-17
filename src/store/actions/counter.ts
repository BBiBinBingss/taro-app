/*
 * @Author: bbibinbings
 * @Date: 2025-12-16 16:42:33
 * @LastEditors: bbibinbings
 * @LastEditTime: 2025-12-16 16:42:42
 * @FilePath: /taro-app/src/store/actions/counter.ts
 * @Description:
 */
// counter 相关 action 创建函数
import { INCREMENT, DECREMENT } from "../constants/counter"

// 增加计数
export const increment = () => ({ type: INCREMENT })
// 减少计数
export const decrement = () => ({ type: DECREMENT })
