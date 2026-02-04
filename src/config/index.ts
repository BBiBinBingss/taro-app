/*
 * @Author: bbibinbings
 * @Date: 2025-12-16
 * @LastEditors: bbibinbings
 * @LastEditTime: 2026-02-04 00:00:00
 * @FilePath: /taro-app/src/config/index.ts
 * @Description: 应用配置中心
 */

// 所有类型已在 @/types 中统一导出

/**
 * 环境变量配置
 */
export const ENV = {
  /** 是否开发环境 */
  isDev: process.env.NODE_ENV === "development",
  /** 是否生产环境 */
  isProd: process.env.NODE_ENV === "production",
  /** 当前环境 */
  mode: process.env.NODE_ENV || "development"
} as const

/**
 * API 配置
 */
export const API_CONFIG = {
  /** API 基础路径 */
  baseURL: (process.env.API_BASE_URL as string) || "",
  /** 请求超时时间(ms) */
  timeout: 10000,
  /** 是否显示请求日志 */
  enableLog: ENV.isDev
} as const

/**
 * 存储 Key 常量
 */
export const STORAGE_KEYS = {
  /** 用户 Token */
  TOKEN: "token",
  /** 用户信息 */
  USER_INFO: "userInfo",
  /** 语言设置 */
  LANGUAGE: "language"
} as const

/**
 * 路由配置
 */
export const ROUTER_CONFIG = {
  /** 登录页路径 */
  LOGIN_PATH: "pages/subpackages/login/login/index",
  /** 首页路径 */
  HOME_PATH: "pages/index/index",
  /** 是否开启路由守卫 */
  enableGuard: true
} as const

/**
 * 应用配置
 */
export const APP_CONFIG = {
  /** 应用名称 */
  name: "Taro App",
  /** 应用版本 */
  version: "1.0.0",
  /** 是否启用小程序更新检查 */
  enableUpdate: true
} as const

/**
 * 向后兼容的导出
 * @deprecated 使用 API_CONFIG.baseURL 代替
 */
export const API_BASE_URL = API_CONFIG.baseURL
