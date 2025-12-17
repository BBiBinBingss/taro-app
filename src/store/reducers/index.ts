// 自动合并 reducers，支持 Vite 动态导入
import { combineReducers } from "redux"

// 动态导入 reducers 目录下除 index.ts 外的所有 reducer
const modules = import.meta.glob("./!(index).ts", { eager: true })
const reducers: Record<string, any> = {}

Object.keys(modules).forEach(key => {
  // 文件名作为 reducer 名
  const name = key.match(/\.\/(.*)\.ts$/)?.[1]
  if (name) {
    reducers[name] = (modules as any)[key].default
  }
})

// 合并所有 reducer
export default combineReducers(reducers)
// 根 state 类型
export type RootState = ReturnType<typeof combineReducers<typeof reducers>>
