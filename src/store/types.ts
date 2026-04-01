/*
 * @Author: bbibinbings
 * @Date: 2025-12-24
 * @Description: Store 通用类型定义
 *
 * 用途：
 * - 放置所有模块共享的基础类型
 * - 避免业务模块之间相互直接依赖实现细节
 *
 * 维护原则：
 * - 通用类型放这里
 * - 模块专属类型放回各自模块文件
 */

import type { StoreApi, UseBoundStore } from "zustand"

/** Zustand 返回的绑定 Hook 类型。 */
export type StoreHook<TStore> = UseBoundStore<StoreApi<TStore>>

/**
 * 每个模块默认导出的统一结构。
 *
 * 约定：
 * - `name`：模块名，建议与文件名一致
 * - `useStore`：该模块对应的 Zustand Hook
 */
export interface StoreModuleDefinition<TStore> {
  name: string
  useStore: StoreHook<TStore>
}

/** 模块文件的完整导出结构。 */
export type StoreModuleExports = Record<string, unknown> & {
  default?: StoreModuleDefinition<unknown>
}

/** 默认导出的模块映射表。 */
export type StoreModuleMap = Record<string, StoreModuleDefinition<unknown>>

/** 模块完整导出映射表。 */
export type StoreModuleNamespaceMap = Record<string, StoreModuleExports>

/**
 * 全局状态类型占位。
 *
 * 当前项目采用模块分治，不强制维护一个静态 RootState 结构；
 * 如果后续需要，也可以在业务层自行扩展精确类型。
 */
export type RootState = Record<string, unknown>

/**
 * `useStore()` 的可选配置。
 *
 * - `shallow: true` 适用于 selector 返回对象的场景
 * - 默认不启用浅比较，避免不必要的额外包装
 */
export interface StoreSelectorOptions {
  shallow?: boolean
}
