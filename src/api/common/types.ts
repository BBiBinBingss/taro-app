/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: common 业务域 API 类型
 *
 * 用途：
 * - 放置多个业务都可能复用的公共接口类型
 * - 作为列表、搜索、字典、演示数据等公共能力的类型基座
 */

/** Todo 项目数据。 */
export interface TodoItem {
  userId: number
  id: number
  title: string
  completed: boolean
}

/** 分页请求参数。 */
export interface PageParams {
  page: number
  pageSize: number
  sortBy?: string
  sortOrder?: "asc" | "desc"
}

/** 分页响应数据。 */
export interface PageResponse<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
  totalPages?: number
  hasNextPage?: boolean
  hasPrevPage?: boolean
}

/** 搜索请求参数。 */
export interface SearchParams extends PageParams {
  keyword?: string
  searchField?: string
  filters?: Record<string, any>
}

/** 搜索响应。 */
export interface SearchResponse<T> extends PageResponse<T> {
  duration?: number
  highlights?: Record<string, any>
}

/** 通用选项项。 */
export interface CommonOptionItem {
  label: string
  value: string | number
  disabled?: boolean
}

/** 通用字典查询参数。 */
export interface DictQueryParams {
  /** 字典编码。 */
  code: string
}
