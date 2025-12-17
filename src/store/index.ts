/*
 * @Author: bbibinbings
 * @Date: 2025-12-16 16:38:13
 * @LastEditors: bbibinbings
 * @LastEditTime: 2025-12-17 09:36:21
 * @FilePath: /taro-app/src/store/index.ts
 * @Description:
 */

// redux store 配置，集成 thunk、logger 中间件
import { createStore, applyMiddleware, compose } from "redux"
import { thunk } from "redux-thunk" // 支持异步 action
import logger from "redux-logger" // 日志中间件，开发环境建议开启
import rootReducer from "./reducers" // 自动合并所有 reducer

// 中间件数组，可按需扩展
const middleware = [thunk, logger]

// 创建 store，应用中间件
const store = createStore(rootReducer, compose(applyMiddleware(...middleware)))

export default store // 导出全局唯一 store 实例
