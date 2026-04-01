/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: 请求模块辅助方法
 */

import { API_CONFIG, STORAGE_KEYS } from "@/config"
import { getStorageItem } from "@/utils/storage"
import { hideLoading, showLoading } from "@/utils/ui"

import type { RequestConfig, RequestHeaders } from "./types"

let requestCount = 0
const CACHE_BUST_PARAM_KEY = "_t"

const isObjectLike = (value: unknown): value is Record<string, unknown> => {
  return Object.prototype.toString.call(value) === "[object Object]"
}

/** 获取当前登录 Token。 */
export const getToken = (): string => {
  return getStorageItem<string>(STORAGE_KEYS.TOKEN, "") || ""
}

/** 拼接基础地址与相对路径。 */
export const joinUrl = (baseURL: string, url: string) => {
  if (/^https?:\/\//.test(url)) return url

  const normalizedBaseURL = baseURL.endsWith("/") ? baseURL.slice(0, -1) : baseURL
  const normalizedUrl = url.startsWith("/") ? url : `/${url}`

  return `${normalizedBaseURL}${normalizedUrl}`
}

/** 标准化请求方法。 */
export const normalizeMethod = (method?: string) => {
  return String(method || "GET").toUpperCase() as "GET" | "POST" | "PUT" | "DELETE" | "PATCH" | "HEAD" | "OPTIONS"
}

/** 是否需要追加时间戳。 */
export const shouldAppendTimestamp = (config: RequestConfig, method: string) => {
  if (config.disableTimestamp) return false
  return ["GET", "DELETE", "HEAD", "OPTIONS"].includes(method)
}

/** 为参数追加时间戳，避免缓存。 */
export const appendTimestampParam = <T>(params: T): T | URLSearchParams | Record<string, unknown> => {
  if (params instanceof URLSearchParams) {
    const nextParams = new URLSearchParams(params)
    nextParams.set(CACHE_BUST_PARAM_KEY, String(Date.now()))
    return nextParams as T
  }

  if (isObjectLike(params)) {
    return {
      ...params,
      [CACHE_BUST_PARAM_KEY]: Date.now()
    }
  }

  return {
    [CACHE_BUST_PARAM_KEY]: Date.now()
  }
}

/** 构造最终请求头。 */
export const getRequestHeaders = (config?: RequestConfig) => {
  const headers: RequestHeaders = {
    "Content-Type": "application/json",
    ...(config?.headers || {})
  }

  if (config?.needAuth === false) {
    return headers
  }

  if (headers.Authorization) {
    return headers
  }

  const token = getToken()
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  return headers
}

/** 解析最终请求地址。 */
export const resolveRequestUrl = (url: string) => {
  return joinUrl(API_CONFIG.baseURL, url)
}

/** 开始请求 Loading。 */
export const startRequestLoading = (config?: RequestConfig) => {
  if (config?.showLoading === false) return

  if (requestCount === 0) {
    showLoading(config?.loadingText)
  }

  requestCount += 1
}

/** 结束请求 Loading。 */
export const finishRequestLoading = (config?: RequestConfig) => {
  if (config?.showLoading === false) return

  requestCount = Math.max(0, requestCount - 1)
  if (requestCount === 0) {
    hideLoading()
  }
}
