/*
 * @Author: bbibinbings
 * @Date: 2025-12-24
 * @Description: Redux store 创建入口（含 thunk 中间件；开发环境可选 logger + DevTools）
 */
import { applyMiddleware, compose, createStore, type Middleware } from "redux"
import { thunk } from "redux-thunk"
import logger from "redux-logger"

import rootReducer from "./reducers"

/** 是否生产环境 */
const isProd = process.env.NODE_ENV === "production"

/** 中间件列表：thunk 支持 dispatch function（异步 action） */
const middlewares: Middleware[] = [thunk]
if (!isProd) {
  /** 开发环境打印 action / state（如不需要可移除 redux-logger） */
  middlewares.push(logger as unknown as Middleware)
}

/**
 * DevTools：浏览器环境下优先使用 Redux DevTools 的 compose
 *（生产环境回退为 Redux 自带 compose）
 */
const composeEnhancers =
  (!isProd && typeof globalThis !== "undefined" && (globalThis as any).__REDUX_DEVTOOLS_EXTENSION_COMPOSE__) || compose

const store = createStore(rootReducer, composeEnhancers(applyMiddleware(...middlewares)))

export default store

/** 供 hooks 使用的 dispatch 类型 */
export type AppDispatch = typeof store.dispatch

export type { RootState } from "./types"
export { counterActions } from "./reducers/counter"
