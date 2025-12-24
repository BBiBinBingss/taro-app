/*
 * @Author: bbibinbings
 * @Date: 2025-12-24
 * @Description: rootReducer（自动聚合当前目录下的 reducer 文件）
 */

import { combineReducers, type Reducer } from "redux"

type ReducerMap = Record<string, Reducer>

function filenameToKey(p: string): string {
  const file = p.split("/").pop() ?? p
  return file.replace(/\.(d\.)?(t|j)sx?$/i, "")
}

// 构建期自动收集 reducers：新增 ./xxx.ts 后自动接入 combineReducers
// 注意：会自动排除 ./index.ts 与 *.d.ts
const reducerModules = import.meta.glob(["./*.ts", "./*.tsx"], { eager: true, import: "default" })

const reducers: ReducerMap = Object.fromEntries(
  Object.entries(reducerModules)
    .filter(([p]) => {
      const key = filenameToKey(p)
      return key !== "index" && !p.endsWith(".d.ts")
    })
    .map(([p, reducer]) => [filenameToKey(p), reducer as Reducer])
)

/** rootReducer：全局 reducer */
const rootReducer = combineReducers(reducers)

export default rootReducer
