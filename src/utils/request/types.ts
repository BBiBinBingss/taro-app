/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: 请求模块类型定义
 */

/** 请求参数对象。 */
export type RequestParams = Record<string, unknown>

/** 请求头对象。 */
export type RequestHeaders = Record<string, string | number | boolean>

/** 标准接口响应结构。 */
export interface ApiResponse<T = unknown> {
  /** 状态码。 */
  code: number
  /** 响应消息。 */
  message: string
  /** 响应数据。 */
  data: T
}

/** 请求错误结构。 */
export interface ApiError {
  /** 错误代码。 */
  code: number
  /** 错误消息。 */
  message: string
  /** 错误数据。 */
  data?: unknown
  /** 是否由页面单独处理。 */
  pageHandled?: boolean
}

/** HTTP 方法。 */
export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH" | "HEAD" | "OPTIONS"

/** 请求配置。 */
export interface RequestConfig<TData = unknown, TParams = RequestParams> {
  /** 请求地址。 */
  url?: string
  /** 请求方法。 */
  method?: HttpMethod | string
  /** URL 查询参数。 */
  params?: TParams
  /** 请求体。 */
  data?: TData
  /** 请求头。 */
  headers?: RequestHeaders
  /** 超时时间。 */
  timeout?: number
  /** 响应类型。 */
  responseType?: "text" | "arraybuffer" | "blob"
  /** 是否显示加载。 */
  showLoading?: boolean
  /** 加载文案。 */
  loadingText?: string
  /** 是否显示错误。 */
  showError?: boolean
  /** 是否需要认证。 */
  needAuth?: boolean
  /** 是否禁用时间戳。 */
  disableTimestamp?: boolean
  /** 扩展字段。 */
  [key: string]: unknown
}

/** 请求拦截器结果。 */
export interface RequestInterceptorResult {
  /** 是否继续。 */
  proceed: boolean
  /** 新配置。 */
  config?: RequestConfig
}

/** 响应拦截器结果。 */
export interface ResponseInterceptorResult<T> {
  /** 是否继续。 */
  proceed: boolean
  /** 响应数据。 */
  data?: T
  /** 错误对象。 */
  error?: ApiError
}
