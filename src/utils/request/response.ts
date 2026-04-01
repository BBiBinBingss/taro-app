/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: 请求响应解析与错误处理
 */

import { ENV, MODULE_CONFIG } from "@/config"
import { showError } from "@/utils/ui"

import type { ApiError, ApiResponse, RequestConfig } from "./types"

const HTTP_STATUS_MESSAGES = {
  401: "未授权,请重新登录",
  403: "拒绝访问",
  404: "请求地址不存在",
  500: "服务器错误"
} as const

/** 获取业务错误文案。 */
export const getBizErrorMessage = (code?: number | null, fallback?: string) => {
  if (typeof code === "number" && code === 401) {
    return "未登录或登录已过期"
  }

  return fallback || "请求失败"
}

/** 获取 HTTP 状态错误文案。 */
export const getStatusErrorMessage = (statusCode: number, data?: unknown) => {
  if (statusCode in HTTP_STATUS_MESSAGES) {
    return HTTP_STATUS_MESSAGES[statusCode as keyof typeof HTTP_STATUS_MESSAGES]
  }

  if (data && typeof data === "object") {
    const maybeMessage = (data as { message?: unknown; msg?: unknown }).message ?? (data as { msg?: unknown }).msg
    if (typeof maybeMessage === "string") {
      return maybeMessage
    }
  }

  return "网络请求失败"
}

/** 统一解析响应数据。 */
export const resolveResponseData = <T = unknown>(data: ApiResponse<T> | T): T => {
  if (!data || typeof data !== "object" || !("code" in data)) {
    return data as T
  }

  if (data.code === 0 || data.code === 200) {
    return data.data
  }

  throw {
    code: data.code,
    message: getBizErrorMessage(data.code, data.message || (data as { msg?: string }).msg),
    data: data.data
  } as ApiError
}

/** 统一处理错误提示与日志。 */
export const handleRequestError = (error: ApiError, config?: RequestConfig) => {
  if (config?.showError !== false && MODULE_CONFIG.request.defaultShowError) {
    setTimeout(() => {
      showError(error.message)
    }, 10)
  }

  if (ENV.isDev) {
    console.error("[Request Error]", { message: error.message, error })
  }

  return Promise.reject(error)
}
