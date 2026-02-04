/*
 * @Author: bbibinbings
 * @Date: 2025-12-24
 * @LastEditors: bbibinbings
 * @LastEditTime: 2026-02-04 00:00:00
 * @FilePath: /taro-app/src/store/index.ts
 * @Description: Redux Store 配置中心
 */
import { applyMiddleware, compose, createStore, type Middleware } from "redux"
import { thunk } from "redux-thunk"
import logger from "redux-logger"

import rootReducer from "./reducers"
import { ENV } from "@/config"

/** 中间件列表 */
const middlewares: Middleware[] = [thunk]

/** 开发环境启用 Redux Logger */
if (ENV.isDev) {
  middlewares.push(logger as unknown as Middleware)
}

/**
 * Redux DevTools 集成
 * 生产环境使用默认 compose
 */
const composeEnhancers =
  (ENV.isDev && typeof globalThis !== "undefined" && (globalThis as any).__REDUX_DEVTOOLS_EXTENSION_COMPOSE__) || compose

/** 创建 Redux Store */
const store = createStore(rootReducer, composeEnhancers(applyMiddleware(...middlewares)))

export default store

/** 类型导出 */
export type { AppDispatch, RootState } from "@/types"

/** Action 导出 */
export { counterActions, counterAsyncActions } from "./reducers/counter"
