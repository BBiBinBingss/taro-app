/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: Store 模块自动注册中心
 *
 * 用途：
 * - 自动扫描 `src/store/modules/*.ts`
 * - 自动扫描 `src/store/modules/<模块名>/index.ts`
 * - 构建默认导出映射与完整导出映射
 *
 * 模块约定：
 * - 每个模块文件或模块目录入口都要默认导出 `StoreModuleDefinition`
 * - 模块文件名 / 目录名建议与 `name` 字段保持一致
 * - 需要暴露的 actions/常量/工具函数使用具名导出
 */

import type { StoreModuleDefinition, StoreModuleExports, StoreModuleMap, StoreModuleNamespaceMap } from "../types"

/**
 * 将文件名转换为模块键名。
 *
 * 例如：
 * `./counter.ts` -> `counter`
 */
function filenameToKey(path: string): string {
  const file = path.split("/").pop() ?? path
  return file.replace(/\.(d\.)?(t|j)sx?$/i, "")
}

/**
 * 根据文件路径推导模块名。
 *
 * 支持两种结构：
 * - `./counter.ts` -> `counter`
 * - `./counter/index.ts` -> `counter`
 */
function modulePathToKey(path: string): string {
  if (path.endsWith("/index.ts") || path.endsWith("/index.tsx")) {
    const segments = path.split("/")
    return segments[segments.length - 2] ?? filenameToKey(path)
  }

  return filenameToKey(path)
}

/**
 * 判断某个模块是否提供了合法的默认导出。
 *
 * 约定：
 * 每个 store 模块都必须默认导出一个 `StoreModuleDefinition`
 */
function isStoreModuleDefinition(module: unknown): module is StoreModuleDefinition<unknown> {
  return Boolean(
    module &&
    typeof module === "object" &&
    "name" in module &&
    "useStore" in module &&
    typeof (module as StoreModuleDefinition<unknown>).name === "string"
  )
}

/**
 * 构建期一次性收集 `modules` 目录下的模块文件。
 *
 * 注意：
 * - 根目录 `index.ts` 会被排除
 * - 目录模块只认 `index.ts` / `index.tsx` 作为入口
 * - 新增模块文件后，无需再修改本文件
 */
const moduleFiles = import.meta.glob(["./*.ts", "./*/index.ts", "./*/index.tsx"], { eager: true }) as Record<
  string,
  StoreModuleExports
>

const moduleEntries = Object.entries(moduleFiles)
  .filter(([path]) => path !== "./index.ts")
  .map(([path, moduleExports]) => [modulePathToKey(path), moduleExports] as const)

/**
 * 中间态模块列表。
 *
 * 每一项都包含：
 * - 规范化后的模块名
 * - 模块文件的完整导出对象
 */

/**
 * 保存每个模块的完整导出对象。
 *
 * 用途：
 * - 支持动态读取 actions / 常量 / 辅助函数
 * - 例如 `getStoreExport("counter", "counterActions")`
 */
export const moduleNamespaces = Object.fromEntries(moduleEntries) as StoreModuleNamespaceMap

/**
 * 仅提取每个模块的默认导出，并构建统一的模块映射表。
 *
 * 用途：
 * - `useStore("counter", ...)`
 * - `getStoreModule("counter")`
 */
export const storeModules = Object.fromEntries(
  moduleEntries
    .map(([key, moduleExports]) => [key, moduleExports.default] as const)
    .filter(([, module]) => isStoreModuleDefinition(module))
    .map(([key, module]) => [module?.name || key, module])
) as StoreModuleMap

/** 所有已注册模块名的联合类型。 */
export type StoreModuleName = keyof typeof storeModules

/** 当前已注册的模块名列表。 */
export const storeModuleNames = Object.keys(storeModules) as StoreModuleName[]

/**
 * 按模块名获取默认导出的 store 定义。
 *
 * 如果模块不存在，会直接抛错，方便尽早暴露配置问题。
 */
export function getStoreModule(name: string): StoreModuleDefinition<unknown> {
  const module = storeModules[name]

  if (!module) {
    throw new Error(`[store] 未找到模块: ${name}`)
  }

  return module
}

/**
 * 直接读取某个模块的当前状态快照。
 *
 * 注意：
 * 该方法不会建立响应式订阅，适合在组件外部使用。
 */
export function getStoreState<TStore = unknown>(name: string): TStore {
  return getStoreModule(name).useStore.getState() as TStore
}

/**
 * 获取某个模块的完整导出对象。
 *
 * 与 `getStoreModule()` 的区别：
 * - `getStoreModule()` 只拿默认导出
 * - `getStoreExports()` 可以读取该模块的所有具名导出
 */
export function getStoreExports(name: string): StoreModuleExports {
  const moduleExports = moduleNamespaces[name]

  if (!moduleExports) {
    throw new Error(`[store] 未找到模块导出: ${name}`)
  }

  return moduleExports
}
