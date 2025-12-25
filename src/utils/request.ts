/*
 * @Author: bbibinbings
 * @Date: 2025-12-16 11:04:56
 * @LastEditors: bbibinbings
 * @LastEditTime: 2025-12-16 11:17:27
 * @FilePath: /taro-app/src/utils/request.ts
 * @Description:
 */

import Taro from "@tarojs/taro"
import axios, { AxiosRequestConfig, AxiosResponse, AxiosError } from "axios"
// 请求拦截器
import type { InternalAxiosRequestConfig } from "axios"

import { API_BASE_URL } from "@/config"

// 定义响应数据的通用结构
export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

export type ApiError = {
  code: number
  message: string
  data?: unknown
}

const request = axios.create({
  baseURL: API_BASE_URL, // 从运行时配置读取
  timeout: 10000,
  headers: {
    "Content-Type": "application/json"
  }
})

request.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // 可在此处添加 token
    const token = (() => {
      try {
        return Taro.getStorageSync("token")
      } catch {
        return typeof localStorage !== "undefined" ? localStorage.getItem("token") : ""
      }
    })()
    if (token && config.headers) {
      config.headers["Authorization"] = `Bearer ${token}`
    }
    return config
  },
  (error: AxiosError) => {
    // 请求错误处理
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    const res: any = response.data

    // 兼容：后端不按 { code, message, data } 返回时，直接透传
    if (!res || typeof res !== "object" || !("code" in res)) {
      return res as any
    }

    if (res.code !== 0) {
      return Promise.reject({ code: res.code, message: res.message || "请求失败", data: res.data } satisfies ApiError)
    }

    return res.data
  },
  (error: AxiosError) => {
    // 网络/服务器错误处理
    let msg = ""
    if (error.response) {
      const data = error.response.data as any
      msg = data?.message || error.response.statusText
    } else if (error.request) {
      msg = "无响应，请检查网络"
    } else {
      msg = error.message
    }
    // 可根据实际情况弹窗/提示
    return Promise.reject({ code: -1, message: msg } satisfies ApiError)
  }
)

// 通用请求方法

export function http<T = any>(config: AxiosRequestConfig): Promise<T> {
  return request(config)
}

// GET 请求
export function get<T = any>(url: string, params?: any, config?: AxiosRequestConfig): Promise<T> {
  return request({
    url,
    method: "GET",
    params,
    ...config
  })
}

// POST 请求（表单）
export function post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
  const body = (() => {
    if (!data) return data
    if (typeof data === "string") return data
    if (data instanceof URLSearchParams) return data
    if (typeof FormData !== "undefined" && data instanceof FormData) return data
    if (typeof data === "object") {
      const params = new URLSearchParams()
      Object.entries(data).forEach(([key, value]) => {
        if (value === undefined || value === null) return
        params.append(key, String(value))
      })
      return params
    }
    return data
  })()

  return request({
    url,
    method: "POST",
    data: body,
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      ...(config?.headers || {})
    },
    ...config
  })
}

// POST 请求（JSON）
export function postJSON<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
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

// 文件上传
export function upload<T = any>(url: string, file: File | Blob, data?: any, config?: AxiosRequestConfig): Promise<T> {
  const formData = new FormData()
  formData.append("file", file)
  if (data) {
    Object.keys(data).forEach(key => {
      formData.append(key, data[key])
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

// 文件下载（返回 blob）
export function download(url: string, params?: any, config?: AxiosRequestConfig): Promise<Blob> {
  return request({
    url,
    method: "GET",
    params,
    responseType: "blob",
    ...config
  })
}

export default request
