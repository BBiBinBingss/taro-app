/*
 * @Author: bbibinbings
 * @Date: 2025-12-24
 * @LastEditors: bbibinbings
 * @LastEditTime: 2026-04-01 00:00:00
 * @FilePath: /taro-app/src/store/index.ts
 * @Description: Store 统一出口
 *
 * 用途：
 * - 为业务侧提供唯一的 store 入口 `@/store`
 * - 统一暴露模块注册能力、Hook 能力和通用类型
 *
 * 设计目标：
 * 1. `src/store/modules/*.ts` 自动注册，无需手写聚合
 * 2. 页面只从 `@/store` 引入公共能力
 * 3. 模块私有类型按需从模块文件导入，避免中心文件无限膨胀
 *
 * 扩展建议：
 * - 新增模块时只需要新增 `src/store/modules/xxx.ts`
 * - 如果只是模块专属类型，不要回写到本文件
 */
export * from "./modules"
export * from "./hooks"

export type {
  RootState,
  StoreHook,
  StoreModuleDefinition,
  StoreModuleExports,
  StoreModuleMap,
  StoreSelectorOptions,
  StoreModuleNamespaceMap
} from "./types"
