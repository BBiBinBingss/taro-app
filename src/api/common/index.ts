/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: common 业务域 API
 *
 * 用途：
 * - 放置框架公共接口示例
 * - 后续可继续扩展搜索、字典、场景配置等基础能力
 */

import { download, get, post, postForm, upload } from "@/utils/request"
import type { RequestConfig } from "@/utils/request/types"

import type { TodoItem } from "./types"

export type { CommonOptionItem, DictQueryParams, PageParams, PageResponse, SearchParams, SearchResponse, TodoItem } from "./types"

/** 测试 GET 请求。 */
export const getTest = (params?: Record<string, unknown>, config?: RequestConfig) => {
  return get<Record<string, unknown>>("/test", params, config)
}

/** 测试 POST 表单请求。 */
export const postFormTest = (data?: Record<string, unknown>, config?: RequestConfig) => {
  return postForm<Record<string, unknown>>("/test", data, config)
}

/** 测试 POST JSON 请求。 */
export const postJSONTest = (data?: Record<string, unknown>, config?: RequestConfig) => {
  return post<Record<string, unknown>>("/testJSON", data, config)
}

/** 测试错误处理。 */
export const testError = (config?: RequestConfig) => {
  return post<Record<string, unknown>>("/testError", null, config)
}

/** 测试文件上传。 */
export const uploadFile = (file: File | Blob, data?: Record<string, unknown>, config?: RequestConfig) => {
  return upload<{ url: string }>("/upload", file, data, config)
}

/** 测试文件下载。 */
export const downloadFile = (params?: Record<string, unknown>, config?: RequestConfig) => {
  return download("/download", params, config)
}

/** 获取 Todo 列表（公共示例接口）。 */
export const getTodoList = (config?: RequestConfig) => {
  return get<TodoItem[]>("https://jsonplaceholder.typicode.com/todos", undefined, {
    ...config,
    showLoading: false
  })
}

/** 获取单个 Todo。 */
export const getTodoById = (id: number, config?: RequestConfig) => {
  return get<TodoItem>(`https://jsonplaceholder.typicode.com/todos/${id}`, undefined, config)
}
