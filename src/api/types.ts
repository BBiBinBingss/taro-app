/*
 * @Author: bbibinbings
 * @Date: 2026-02-04
 * @Description: API 接口相关的类型定义
 */

/**
 * ============ 通用业务类型 ============
 */

/**
 * Todo 项目数据
 */
export interface TodoItem {
  /** 用户 ID */
  userId: number
  /** Todo ID */
  id: number
  /** 标题 */
  title: string
  /** 是否完成 */
  completed: boolean
}

/**
 * 用户信息
 */
export interface UserInfo {
  /** 用户 ID */
  id: number
  /** 用户名 */
  username: string
  /** 邮箱 */
  email: string
  /** 头像 */
  avatar?: string
  /** 手机号 */
  phone?: string
  /** 创建时间 */
  createdAt?: string
  /** 更新时间 */
  updatedAt?: string
}

/**
 * 登录请求参数
 */
export interface LoginRequest {
  /** 用户名或邮箱 */
  username: string
  /** 密码 */
  password: string
  /** 是否记住我 */
  rememberMe?: boolean
}

/**
 * 登录响应
 */
export interface LoginResponse {
  /** 访问 Token */
  accessToken: string
  /** 刷新 Token */
  refreshToken?: string
  /** Token 过期时间(秒) */
  expiresIn?: number
  /** 用户信息 */
  user?: UserInfo
}

/**
 * ============ 分页相关 ============
 */

/**
 * 分页请求参数
 */
export interface PageParams {
  /** 页码(从 1 开始) */
  page: number
  /** 每页数量 */
  pageSize: number
  /** 排序字段 */
  sortBy?: string
  /** 排序方向(asc/desc) */
  sortOrder?: "asc" | "desc"
}

/**
 * 分页响应数据
 * @template T - 列表项类型
 */
export interface PageResponse<T> {
  /** 列表数据 */
  list: T[]
  /** 总数 */
  total: number
  /** 当前页码 */
  page: number
  /** 每页数量 */
  pageSize: number
  /** 总页数 */
  totalPages?: number
  /** 是否有下一页 */
  hasNextPage?: boolean
  /** 是否有上一页 */
  hasPrevPage?: boolean
}

/**
 * ============ 搜索相关 ============
 */

/**
 * 搜索请求参数
 */
export interface SearchParams extends PageParams {
  /** 搜索关键词 */
  keyword?: string
  /** 搜索字段 */
  searchField?: string
  /** 额外的查询条件 */
  filters?: Record<string, any>
}

/**
 * 搜索响应
 */
export interface SearchResponse<T> extends PageResponse<T> {
  /** 搜索耗时(毫秒) */
  duration?: number
  /** 高亮结果 */
  highlights?: Record<string, any>
}

/**
 * ============ 上传相关 ============
 */

/**
 * 文件上传请求
 */
export interface FileUploadRequest {
  /** 文件对象 */
  file: File | Blob
  /** 文件名 */
  filename?: string
  /** 文件类型 */
  type?: string
  /** 额外字段 */
  [key: string]: any
}

/**
 * 文件上传响应
 */
export interface FileUploadResponse {
  /** 文件 URL */
  url: string
  /** 文件 ID */
  fileId?: string
  /** 文件大小 */
  size?: number
  /** 上传时间 */
  uploadedAt?: string
}

/**
 * ============ 数据导出相关 ============
 */

/**
 * 导出数据格式
 */
export type ExportFormat = "csv" | "excel" | "pdf" | "json"

/**
 * 导出请求参数
 */
export interface ExportRequest {
  /** 导出格式 */
  format: ExportFormat
  /** 导出的数据 ID 列表 */
  ids?: number[]
  /** 导出的字段 */
  fields?: string[]
  /** 额外参数 */
  [key: string]: any
}

/**
 * 导出响应
 */
export interface ExportResponse {
  /** 下载 URL */
  downloadUrl: string
  /** 文件名 */
  filename: string
  /** 导出时间 */
  exportedAt?: string
}

/**
 * ============ 批量操作相关 ============
 */

/**
 * 批量操作请求
 */
export interface BatchOperationRequest {
  /** 操作类型(delete/update/export 等) */
  action: string
  /** 目标 ID 列表 */
  ids: number[]
  /** 操作参数 */
  params?: Record<string, any>
}

/**
 * 批量操作响应
 */
export interface BatchOperationResponse {
  /** 成功数量 */
  successCount: number
  /** 失败数量 */
  failureCount: number
  /** 失败详情 */
  failures?: Array<{
    /** 项目 ID */
    id: number
    /** 失败原因 */
    reason: string
  }>
}

/**
 * ============ 其他通用类型 ============
 */

/**
 * 通用响应包装
 * @template T - 数据类型
 */
export interface ApiWrapper<T = any> {
  /** 是否成功 */
  success: boolean
  /** 状态码 */
  code: number
  /** 消息 */
  message: string
  /** 数据 */
  data?: T
  /** 错误详情 */
  error?: string
  /** 请求时间戳 */
  timestamp?: number
}

/**
 * 树形数据节点
 */
export interface TreeNode<T = any> {
  /** 节点 ID */
  id: string | number
  /** 节点名称 */
  name: string
  /** 节点数据 */
  data?: T
  /** 子节点列表 */
  children?: TreeNode<T>[]
  /** 是否为叶子节点 */
  isLeaf?: boolean
  /** 节点级别 */
  level?: number
  /** 父节点 ID */
  parentId?: string | number
}

/**
 * 选项类型
 */
export interface OptionItem<V = string | number> {
  /** 选项值 */
  value: V
  /** 选项文本 */
  label: string
  /** 是否禁用 */
  disabled?: boolean
  /** 其他属性 */
  [key: string]: any
}

/**
 * 时间范围
 */
export interface DateRange {
  /** 开始时间 */
  startDate: string | Date
  /** 结束时间 */
  endDate: string | Date
}
