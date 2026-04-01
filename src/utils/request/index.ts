/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: 请求模块统一出口
 */

import type { RequestConfig, RequestParams } from "./types"
import { taroRequest } from "./taroRequest"
import { taroUploadFile } from "./upload"

export type { ApiError, ApiResponse, RequestConfig, RequestHeaders, RequestParams } from "./types"
export { getBizErrorMessage, getStatusErrorMessage, handleRequestError, resolveResponseData } from "./response"

/** 统一请求入口。 */
export function request<T = unknown>(config: RequestConfig): Promise<T> {
  return taroRequest<T>(config)
}

/** GET 请求。 */
export function get<T = unknown, TParams extends RequestParams = RequestParams>(
  url: string,
  params?: TParams,
  config?: RequestConfig
): Promise<T> {
  return request({
    url,
    method: "GET",
    params,
    ...config
  })
}

/** POST JSON 请求。 */
export function post<T = unknown, TData = unknown>(url: string, data?: TData, config?: RequestConfig): Promise<T> {
  return request({
    url,
    method: "POST",
    data,
    headers: {
      "Content-Type": "application/json",
      ...(config?.headers || {})
    },
    ...config
  })
}

/** POST 表单请求。 */
export function postForm<T = unknown, TData = unknown>(url: string, data?: TData, config?: RequestConfig): Promise<T> {
  const formData = (() => {
    if (!data) return data
    if (typeof data === "string") return data
    if (data instanceof URLSearchParams) return data
    if (typeof FormData !== "undefined" && data instanceof FormData) return data
    if (typeof data === "object") {
      const params = new URLSearchParams()
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, String(value))
        }
      })
      return params
    }
    return data
  })()

  return request({
    url,
    method: "POST",
    data: formData,
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      ...(config?.headers || {})
    },
    ...config
  })
}

/** PUT 请求。 */
export function put<T = unknown, TData = unknown>(url: string, data?: TData, config?: RequestConfig): Promise<T> {
  return request({
    url,
    method: "PUT",
    data,
    ...config
  })
}

/** DELETE 请求。 */
export function del<T = unknown, TParams extends RequestParams = RequestParams>(
  url: string,
  params?: TParams,
  config?: RequestConfig
): Promise<T> {
  return request({
    url,
    method: "DELETE",
    params,
    ...config
  })
}

/** 文件上传。 */
export function upload<T = unknown>(
  url: string,
  file: string | File | Blob,
  data?: Record<string, unknown>,
  config?: RequestConfig
): Promise<T> {
  if (typeof file === "string") {
    return taroUploadFile<T>(url, file, data, config)
  }

  const formData = new FormData()
  formData.append("file", file)

  if (data) {
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, value instanceof Blob ? value : String(value))
      }
    })
  }

  return request({
    url,
    method: "POST",
    data: formData,
    headers: {
      "Content-Type": "multipart/form-data",
      ...(config?.headers || {})
    },
    ...config
  })
}

/** 文件下载。 */
export function download(url: string, params?: RequestParams, config?: RequestConfig): Promise<Blob> {
  return request({
    url,
    method: "GET",
    params,
    responseType: "blob",
    ...config
  })
}

/** 并发请求。 */
export function all<T = unknown>(requests: Array<Promise<T>>): Promise<T[]> {
  return Promise.all(requests)
}
