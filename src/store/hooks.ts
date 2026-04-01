/*
 * @Author: bbibinbings
 * @Date: 2025-12-24
 * @Description: Zustand Store Hook 辅助函数（统一入口）
 *
 * 用途：
 * - 对外提供统一的 `useStore()` 访问方式
 * - 屏蔽模块注册、浅比较等底层细节
 *
 * 约定：
 * - 页面组件优先使用 `useStore()`
 * - selector 返回对象时，请传 `{ shallow: true }`
 * - 只有在封装更底层能力时，才直接使用 `useStoreModule()`
 *
 * 常见示例：
 * - `useStore<UserStore, string | null>("user", state => state.token)`
 * - `useStore("user", state => ({ token: state.token, logout: state.logout }), { shallow: true })`
 */

import { useShallow } from "zustand/react/shallow"

import { getStoreExports, getStoreModule } from "./modules"
import type { StoreHook, StoreSelectorOptions } from "./types"

/**
 * 根据模块名获取对应的 Zustand Hook。
 *
 * 适用场景：
 * 1. 需要在通用工具中按模块名动态读取 store
 * 2. 需要基于统一入口继续封装业务 Hook
 */
export function useStoreModule<TStore = unknown>(name: string): StoreHook<TStore> {
  return getStoreModule(name).useStore as StoreHook<TStore>
}

/**
 * 对已经拿到的 Zustand Hook 做一次 selector 订阅。
 *
 * 说明：
 * - 这是一个底层辅助函数
 * - 业务组件优先使用下方的 `useStore()`
 * - 如果 selector 返回对象，请优先在 `useStore()` 中通过配置启用浅比较
 */
export function useStoreSelector<TStore, TSelected>(useStore: StoreHook<TStore>, selector: (state: TStore) => TSelected) {
  return useStore(selector)
}

/**
 * 统一的 Store 读取 Hook。
 *
 * 用法建议：
 * - 读取单个字段：直接传 selector
 * - 读取对象切片：加上 `{ shallow: true }`，避免每次返回新对象导致重复渲染
 * - 读取模块动作集合时，也建议使用 `{ shallow: true }`
 *
 * 示例：
 * `useStore<UserStore, string>("user", s => s.token ?? "")`
 * `useStore<UserStore>("user", s => ({ token: s.token, logout: s.logout }), { shallow: true })`
 */
export function useStore<TStore, TSelected>(
  name: string,
  selector: (state: TStore) => TSelected,
  options?: StoreSelectorOptions
): TSelected {
  const useBoundStore = useStoreModule<TStore>(name)

  return useBoundStore(options?.shallow ? useShallow(selector) : selector)
}

/**
 * 动态获取某个模块的具名导出。
 *
 * 常用于组件外部读取 actions、常量、工具方法等非默认导出内容。
 * 例如：`getStoreExport("counter", "counterActions")`
 */
export function getStoreExport<TExport = unknown>(name: string, exportName: string): TExport {
  return getStoreExports(name)[exportName] as TExport
}
