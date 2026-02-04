/*
 * @Author: bbibinbings
 * @Date: 2026-02-04
 * @Description: 全局类型系统使用示例
 *
 * 本文件演示如何从 @/types 中统一导入和使用所有类型
 * 不需要在各个文件中分别导入各模块的 types 文件
 */

/**
 * ============ 方案说明 ============
 *
 * ✅ 统一导出原则:
 *    所有 TypeScript 类型都已集中在 src/types/index.ts 中导出
 *    这样可以直接从 @/types 导入使用，无需关心各模块的具体位置
 *
 * ============ 使用示例 ============
 */

// ─────────────────────────────────────────────────────────────
// ✅ 示例1: 在 API 层使用类型
// ─────────────────────────────────────────────────────────────

import type { TodoItem, UserInfo, PageResponse, ApiResponse, RequestConfig } from "@/types"
import { get, post } from "@/utils/request"

/**
 * 获取 Todo 列表
 */
export const getTodoList = (config?: RequestConfig) => {
  return get<ApiResponse<TodoItem[]>>("/api/todos", {}, config)
}

/**
 * 创建用户
 */
export const createUser = (data: UserInfo, config?: RequestConfig) => {
  return post<ApiResponse<UserInfo>>("/api/users", data, config)
}

// ─────────────────────────────────────────────────────────────
// ✅ 示例2: 在组件中使用 Hook 类型
// ─────────────────────────────────────────────────────────────

import type { UseRequestResult, UseToggleResult } from "@/types"
import { useRequest, useToggle } from "@/hooks"

/**
 * 使用数据请求 Hook
 */
export function TodoListComponent() {
  const { data, loading, error }: UseRequestResult<TodoItem[]> = useRequest(() => getTodoList(), { manual: false })

  const { state: isExpanded, toggle }: UseToggleResult<boolean> = useToggle(false)

  // 组件逻辑...
  return null
}

// ─────────────────────────────────────────────────────────────
// ✅ 示例3: 在配置中使用类型
// ─────────────────────────────────────────────────────────────

import type { EnvironmentInfo, ApiConfig, AppConfig } from "@/types"

/**
 * 根据环境配置 API
 */
export function setupApiConfig(env: EnvironmentInfo, config: ApiConfig, appConfig: AppConfig) {
  if (env.isDev) {
    console.log("Development mode:", appConfig.name)
  }
}

// ─────────────────────────────────────────────────────────────
// ✅ 示例4: 在组件 Props 中使用类型
// ─────────────────────────────────────────────────────────────

import type { NavbarProps, ErrorBoundaryProps, ModalProps } from "@/types"

/**
 * 导航栏使用示例
 */
export function HeaderComponent(props: NavbarProps) {
  void props
  return null
}

/**
 * 错误边界使用示例
 */
export function AppWrapper(props: ErrorBoundaryProps) {
  void props
  return null
}

// ─────────────────────────────────────────────────────────────
// ✅ 示例5: 在路由中使用类型
// ─────────────────────────────────────────────────────────────

import type { RouteMeta, RouteDefinition } from "@/types"

/**
 * 路由元信息定义
 */
export const routeMeta: RouteMeta = {
  title: "首页",
  auth: "public",
  hideNav: false
}

/**
 * 路由定义
 */
export const route: RouteDefinition = {
  path: "/pages/index",
  name: "Index",
  title: "首页",
  meta: routeMeta
}

// ─────────────────────────────────────────────────────────────
// ✅ 示例6: 在表格组件中使用类型
// ─────────────────────────────────────────────────────────────

import type { ColumnDef, TableProps } from "@/types"

interface User {
  id: number
  name: string
  email: string
}

/**
 * 表格列定义
 */
export const userColumns: ColumnDef<User>[] = [
  {
    key: "id",
    title: "ID",
    dataIndex: "id",
    width: 80
  },
  {
    key: "name",
    title: "名称",
    dataIndex: "name"
  },
  {
    key: "email",
    title: "邮箱",
    dataIndex: "email"
  }
]

/**
 * 表格使用示例
 */
export const userTableProps: TableProps<User> = {
  dataSource: [],
  columns: userColumns,
  pagination: true,
  pageSize: 10
}

// ─────────────────────────────────────────────────────────────
// ✅ 示例7: 在工具函数中使用类型
// ─────────────────────────────────────────────────────────────

import type { StorageData, DateRange, TreeNode, OptionItem } from "@/types"

/**
 * 存储数据(支持过期)
 */
export function saveUserData(userId: number, userData: any) {
  const data: StorageData<typeof userData> = {
    value: userData,
    expireAt: Date.now() + 24 * 60 * 60 * 1000 // 24小时后过期
  }
  // 保存逻辑...
}

/**
 * 日期范围查询
 */
export function queryByDateRange(range: DateRange) {
  // 查询逻辑...
}

/**
 * 树形结构处理
 */
export function flattenTree<T>(tree: TreeNode<T>[]): T[] {
  const result: T[] = []
  const traverse = (nodes: TreeNode<T>[]) => {
    for (const node of nodes) {
      if (node.data) result.push(node.data)
      if (node.children) traverse(node.children)
    }
  }
  traverse(tree)
  return result
}

/**
 * 下拉选项列表
 */
export const statusOptions: OptionItem<"active" | "inactive">[] = [
  { value: "active", label: "活跃" },
  { value: "inactive", label: "非活跃" }
]

// ─────────────────────────────────────────────────────────────
// ✅ 示例8: 在状态管理中使用类型
// ─────────────────────────────────────────────────────────────

import type { RootState, CounterState } from "@/types"
import { useAppSelector, useAppDispatch } from "@/store/hooks"

/**
 * 使用选择器获取状态
 */
export function useCounter() {
  const dispatch = useAppDispatch()
  const count: number = useAppSelector((state: RootState) => state.counter.value)
  return { count, dispatch }
}

// ─────────────────────────────────────────────────────────────
// ✅ 优势总结
// ─────────────────────────────────────────────────────────────

/**
 * 通过统一的 @/types 导出,获得以下优势:
 *
 * 1. 统一管理
 *    ✅ 所有类型集中在一个地方维护
 *    ✅ 便于查找和理解 API 契约
 *    ✅ 易于扩展和版本管理
 *
 * 2. 简化导入
 *    ✅ 不需要记住各模块的 types 文件位置
 *    ✅ 自动完成支持完整的类型列表
 *    ✅ 减少导入语句的复杂度
 *
 * 3. 提高可维护性
 *    ✅ 修改类型只需在一个地方操作
 *    ✅ 类型别名和重导出易于管理
 *    ✅ 减少循环依赖的风险
 *
 * 4. 更好的开发体验
 *    ✅ IDE 中清晰的类型提示
 *    ✅ 完整的类型跳转支持
 *    ✅ 快速的类型查询 (Ctrl+Click)
 *
 * 5. 一致的代码风格
 *    ✅ 所有文件都从同一个地方导入类型
 *    ✅ 减少模块间的直接依赖
 *    ✅ 更容易进行代码审查
 */
