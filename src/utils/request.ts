/*
 * @Author: bbibinbings
 * @Date: 2025-12-16 11:04:56
 * @LastEditors: bbibinbings
 * @LastEditTime: 2026-02-04 00:00:00
 * @FilePath: /taro-app/src/utils/request.ts
 * @Description: HTTP 请求封装 - 支持多端(H5/小程序)
 */

import Taro from "@tarojs/taro"
import axios, { AxiosResponse, AxiosError, InternalAxiosRequestConfig } from "axios"
import { API_CONFIG, STORAGE_KEYS, ENV } from "@/config"
import type { ApiResponse, ApiError, RequestConfig } from "@/types"

/**
 * 获取 Token
 */
const getToken = (): string => {
  try {
    return Taro.getStorageSync(STORAGE_KEYS.TOKEN) || ""
  } catch {
    return typeof localStorage !== "undefined" ? localStorage.getItem(STORAGE_KEYS.TOKEN) || "" : ""
  }
}

/**
 * 显示加载提示
 */
const showLoading = (title = "加载中...") => {
  try {
    Taro.showLoading({ title, mask: true })
  } catch (e) {
    console.warn("[Request] showLoading failed:", e)
  }
}

/**
 * 隐藏加载提示
 */
const hideLoading = () => {
  try {
    Taro.hideLoading()
  } catch (e) {
    console.warn("[Request] hideLoading failed:", e)
  }
}

/**
 * 显示错误提示
 */
const showToast = (title: string, icon: "none" | "success" | "error" = "none") => {
  try {
    Taro.showToast({ title, icon, duration: 2000 })
  } catch (e) {
    console.error("[Request] showToast failed:", e)
  }
}

/**
 * 创建 Axios 实例
 */
const instance = axios.create({
  baseURL: API_CONFIG.baseURL,
  timeout: API_CONFIG.timeout,
  headers: {
    "Content-Type": "application/json"
  }
})

/** 当前正在进行的请求数 */
let requestCount = 0

/**
 * 请求拦截器
 */
instance.interceptors.request.use(
  (config: InternalAxiosRequestConfig & RequestConfig) => {
    // 显示加载提示
    if (config.showLoading !== false) {
      if (requestCount === 0) {
        showLoading(config.loadingText)
      }
      requestCount++
    }

    // 添加 Token
    const token = getToken()
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }

    // 日志输出(开发环境)
    if (API_CONFIG.enableLog) {
      console.log("[Request]", {
        url: config.url,
        method: config.method,
        params: config.params,
        data: config.data
      })
    }

    return config
  },
  (error: AxiosError) => {
    requestCount = Math.max(0, requestCount - 1)
    if (requestCount === 0) {
      hideLoading()
    }
    return Promise.reject(error)
  }
)

/**
 * 响应拦截器
 */
instance.interceptors.response.use(
  (response: AxiosResponse<ApiResponse> & { config: RequestConfig }) => {
    requestCount = Math.max(0, requestCount - 1)
    if (requestCount === 0) {
      hideLoading()
    }

    const res = response.data

    // 日志输出(开发环境)
    if (API_CONFIG.enableLog) {
      console.log("[Response]", {
        url: response.config.url,
        data: res
      })
    }

    // 兼容不规范的后端响应
    if (!res || typeof res !== "object" || !("code" in res)) {
      return res as any
    }

    // 成功响应
    if (res.code === 0 || res.code === 200) {
      return res.data
    }

    // 未登录/Token 失效
    if (res.code === 401) {
      handleUnauthorized()
      return Promise.reject({ code: res.code, message: "未登录或登录已过期", data: res.data } as ApiError)
    }

    // 业务错误
    const error: ApiError = {
      code: res.code,
      message: res.message || "请求失败",
      data: res.data
    }

    if (response.config.showError !== false) {
      showToast(error.message, "none")
    }

    return Promise.reject(error)
  },
  (error: AxiosError & { config: RequestConfig }) => {
    requestCount = Math.max(0, requestCount - 1)
    if (requestCount === 0) {
      hideLoading()
    }

    let message = "网络请求失败"

    if (error.response) {
      const { status, data } = error.response
      switch (status) {
        case 401:
          message = "未授权,请重新登录"
          handleUnauthorized()
          break
        case 403:
          message = "拒绝访问"
          break
        case 404:
          message = "请求地址不存在"
          break
        case 500:
          message = "服务器错误"
          break
        default:
          message = (data as any)?.message || error.response.statusText
      }
    } else if (error.request) {
      message = "无响应,请检查网络"
    } else {
      message = error.message || "请求配置错误"
    }

    if (error.config?.showError !== false) {
      showToast(message, "none")
    }

    if (ENV.isDev) {
      console.error("[Request Error]", { message, error })
    }

    return Promise.reject({ code: -1, message, data: error } as ApiError)
  }
)

/**
 * 处理未授权(跳转登录)
 */
const handleUnauthorized = () => {
  try {
    // 清除 Token
    Taro.removeStorageSync(STORAGE_KEYS.TOKEN)
    Taro.removeStorageSync(STORAGE_KEYS.USER_INFO)

    // 跳转登录页
    Taro.navigateTo({
      url: `/pages/subpackages/login/login/index`
    }).catch(() => {
      Taro.reLaunch({ url: `/pages/subpackages/login/login/index` })
    })
  } catch (e) {
    console.error("[Request] handleUnauthorized failed:", e)
  }
}

/**
 * 通用请求方法
 */
export function request<T = any>(config: RequestConfig): Promise<T> {
  return instance(config)
}

/**
 * GET 请求
 */
export function get<T = any>(url: string, params?: any, config?: RequestConfig): Promise<T> {
  return instance({
    url,
    method: "GET",
    params,
    ...config
  })
}

/**
 * POST 请求(JSON)
 */
export function post<T = any>(url: string, data?: any, config?: RequestConfig): Promise<T> {
  return instance({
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

/**
 * POST 请求(表单)
 */
export function postForm<T = any>(url: string, data?: any, config?: RequestConfig): Promise<T> {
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

  return instance({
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

/**
 * PUT 请求
 */
export function put<T = any>(url: string, data?: any, config?: RequestConfig): Promise<T> {
  return instance({
    url,
    method: "PUT",
    data,
    ...config
  })
}

/**
 * DELETE 请求
 */
export function del<T = any>(url: string, params?: any, config?: RequestConfig): Promise<T> {
  return instance({
    url,
    method: "DELETE",
    params,
    ...config
  })
}

/**
 * 文件上传
 */
export function upload<T = any>(url: string, file: File | Blob, data?: Record<string, any>, config?: RequestConfig): Promise<T> {
  const formData = new FormData()
  formData.append("file", file)

  if (data) {
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, value)
      }
    })
  }

  return instance({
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

/**
 * 文件下载
 */
export function download(url: string, params?: any, config?: RequestConfig): Promise<Blob> {
  return instance({
    url,
    method: "GET",
    params,
    responseType: "blob",
    ...config
  })
}

/**
 * 批量请求
 */
export function all<T = any>(requests: Promise<any>[]): Promise<T[]> {
  return Promise.all(requests)
}

/** 默认导出 */
export default instance

/** 兼容旧版导出 */
export const postJSON = post
