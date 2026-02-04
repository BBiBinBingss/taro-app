/*
 * @Author: bbibinbings
 * @Date: 2026-02-04
 * @Description: 工具函数和请求相关的类型定义
 */

import type { AxiosRequestConfig } from "axios"

/**
 * ============ HTTP 请求相关类型 ============
 */

/**
 * 通用 API 响应结构
 */
export interface ApiResponse<T = any> {
  /** 状态码 */
  code: number
  /** 响应消息 */
  message: string
  /** 响应数据 */
  data: T
}

/**
 * API 错误类型
 */
export interface ApiError {
  /** 错误代码 */
  code: number
  /** 错误消息 */
  message: string
  /** 错误数据 */
  data?: unknown
}

/**
 * 请求配置扩展
 * @extends AxiosRequestConfig
 */
export interface RequestConfig extends AxiosRequestConfig {
  /** 是否显示加载提示 */
  showLoading?: boolean
  /** 加载提示文本 */
  loadingText?: string
  /** 是否显示错误提示 */
  showError?: boolean
  /** 是否需要认证 */
  needAuth?: boolean
}

/**
 * ============ 工具函数类型 ============
 */

/**
 * 防抖函数类型
 */
export interface DebouncedFunction<T extends (...args: any[]) => any> {
  (...args: Parameters<T>): void
  cancel: () => void
  flush: () => void
}

/**
 * 节流函数类型
 */
export interface ThrottledFunction<T extends (...args: any[]) => any> {
  (...args: Parameters<T>): void
  cancel: () => void
  flush: () => void
}

/**
 * 带过期时间的存储数据结构
 */
export interface StorageData<T> {
  /** 数据内容 */
  value: T
  /** 过期时间戳(毫秒) */
  expireAt?: number
}

/**
 * 日期格式化选项
 */
export interface DateFormatOptions {
  /** 日期格式字符串 */
  format?: string
  /** 语言 */
  locale?: string
}

/**
 * 数字格式化选项
 */
export interface NumberFormatOptions {
  /** 小数位数 */
  decimals?: number
  /** 小数点分隔符 */
  decimalSeparator?: string
  /** 千位分隔符 */
  thousandsSeparator?: string
}

/**
 * HTTP 方法类型
 */
export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH" | "HEAD" | "OPTIONS"

/**
 * 请求拦截器返回类型
 */
export interface RequestInterceptorResult {
  /** 是否继续请求 */
  proceed: boolean
  /** 新的请求配置 */
  config?: RequestConfig
}

/**
 * 响应拦截器返回类型
 */
export interface ResponseInterceptorResult<T> {
  /** 是否继续处理 */
  proceed: boolean
  /** 处理后的数据 */
  data?: T
  /** 错误信息 */
  error?: ApiError
}
