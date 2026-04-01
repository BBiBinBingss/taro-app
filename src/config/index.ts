/*
 * @Author: bbibinbings
 * @Date: 2025-12-16
 * @LastEditors: bbibinbings
 * @LastEditTime: 2026-04-01
 * @FilePath: /taro-app/src/config/index.ts
 * @Description: 应用配置中心（基础框架版）
 *
 * 设计目标：
 * - 统一收口环境、平台、资源、模块开关等配置
 * - 保留简单 API，同时为后续业务场景扩展预留空间
 * - 尽量与 H5 / 小程序双端运行方式保持兼容
 */

import type {
  ApiConfig,
  AppConfig,
  EnvironmentInfo,
  ModuleConfig,
  PlatformConfig,
  ResourceConfig,
  RouterConfig,
  RuntimeMode,
  StorageKeysConfig
} from "./types"

type SafeProcessEnv = Partial<Record<string, string | undefined>>

const SAFE_PROCESS_ENV: SafeProcessEnv =
  typeof globalThis !== "undefined" && "process" in globalThis
    ? ((globalThis as { process?: { env?: SafeProcessEnv } }).process?.env ?? {})
    : {}

const getEnvValue = (key: string) => SAFE_PROCESS_ENV[key] ?? process.env[key]

const pickFirstNonEmpty = (...values: Array<string | undefined>) => values.find(value => Boolean(value)) ?? ""

const withTrailingSlash = (value: string) => {
  if (!value) return ""
  return value.endsWith("/") ? value : `${value}/`
}

const resolveMode = (): RuntimeMode => {
  const current = String(getEnvValue("NODE_ENV") || "development")

  if (current === "production" || current === "test") {
    return current
  }

  return "development"
}

const TARO_ENV = String(getEnvValue("TARO_ENV") || "")
const CURRENT_MODE = resolveMode()
const CURRENT_APP_ENV = String(getEnvValue("TARO_APP_ENV") || CURRENT_MODE)
const IS_H5 = TARO_ENV === "h5"
const IS_WEAPP = TARO_ENV === "weapp"
const IS_MINI = !IS_H5

/** 环境信息。 */
export const ENV: EnvironmentInfo = {
  isDev: CURRENT_MODE === "development",
  isTest: CURRENT_MODE === "test",
  isProd: CURRENT_MODE === "production",
  env: CURRENT_MODE,
  mode: CURRENT_MODE,
  appEnv: CURRENT_APP_ENV,
  taroEnv: TARO_ENV || "unknown",
  isH5: IS_H5,
  isWeapp: IS_WEAPP,
  isMini: IS_MINI,
  isAlipay: TARO_ENV === "alipay",
  isSwan: TARO_ENV === "swan"
}

/** 平台运行时配置。 */
export const PLATFORM_CONFIG: PlatformConfig = {
  h5: {
    apiBaseURL: withTrailingSlash(
      pickFirstNonEmpty(getEnvValue("TARO_APP_H5_BASE_URL"), getEnvValue("TARO_APP_BASE_URL"), getEnvValue("API_BASE_URL"))
    ),
    resourceURL: withTrailingSlash(
      pickFirstNonEmpty(getEnvValue("TARO_APP_H5_RESOURCE_URL"), getEnvValue("TARO_APP_RESOURCE_URL"))
    ),
    fontsURL: withTrailingSlash(pickFirstNonEmpty(getEnvValue("TARO_APP_H5_FONTS_URL"), getEnvValue("TARO_APP_FONTS_URL")))
  },
  weapp: {
    apiBaseURL: withTrailingSlash(
      pickFirstNonEmpty(
        getEnvValue("TARO_APP_WEAPP_BASE_URL"),
        getEnvValue("TARO_APP_MINI_BASE_URL"),
        getEnvValue("API_BASE_URL")
      )
    ),
    resourceURL: withTrailingSlash(
      pickFirstNonEmpty(
        getEnvValue("TARO_APP_WEAPP_RESOURCE_URL"),
        getEnvValue("TARO_APP_MINI_RESOURCE_URL"),
        getEnvValue("TARO_APP_RESOURCE_URL")
      )
    ),
    fontsURL: withTrailingSlash(
      pickFirstNonEmpty(
        getEnvValue("TARO_APP_WEAPP_FONTS_URL"),
        getEnvValue("TARO_APP_MINI_FONTS_URL"),
        getEnvValue("TARO_APP_FONTS_URL")
      )
    )
  },
  mini: {
    apiBaseURL: withTrailingSlash(
      pickFirstNonEmpty(
        getEnvValue("TARO_APP_WEAPP_BASE_URL"),
        getEnvValue("TARO_APP_MINI_BASE_URL"),
        getEnvValue("API_BASE_URL")
      )
    ),
    resourceURL: withTrailingSlash(
      pickFirstNonEmpty(
        getEnvValue("TARO_APP_WEAPP_RESOURCE_URL"),
        getEnvValue("TARO_APP_MINI_RESOURCE_URL"),
        getEnvValue("TARO_APP_RESOURCE_URL")
      )
    ),
    fontsURL: withTrailingSlash(
      pickFirstNonEmpty(
        getEnvValue("TARO_APP_WEAPP_FONTS_URL"),
        getEnvValue("TARO_APP_MINI_FONTS_URL"),
        getEnvValue("TARO_APP_FONTS_URL")
      )
    )
  }
}

const currentPlatformConfig = ENV.isH5 ? PLATFORM_CONFIG.h5 : PLATFORM_CONFIG.weapp

/** API 配置。 */
export const API_CONFIG: ApiConfig = {
  baseURL: currentPlatformConfig.apiBaseURL,
  timeout: 10000,
  enableLog: ENV.isDev,
  retry: false,
  retryCount: 0,
  retryDelay: 0
}

/** 资源配置。 */
export const RESOURCE_CONFIG: ResourceConfig = {
  baseURL: currentPlatformConfig.resourceURL,
  staticURL: currentPlatformConfig.resourceURL,
  fontsURL: currentPlatformConfig.fontsURL
}

/** 存储 Key 常量。 */
export const STORAGE_KEYS: StorageKeysConfig = {
  TOKEN: "token",
  USER_INFO: "userInfo",
  LANGUAGE: "language",
  APP_ENV: "appEnv"
}

/** 路由配置。 */
export const ROUTER_CONFIG: RouterConfig = {
  LOGIN_PATH: "pages/subpackages/login/login/index",
  HOME_PATH: "pages/index/index",
  protectedRoutes: [],
  publicRoutes: [],
  enableGuard: true
}

/** 模块能力开关。 */
export const MODULE_CONFIG: ModuleConfig = {
  auth: {
    persistUser: true,
    enableGuard: true
  },
  request: {
    enableLog: ENV.isDev,
    defaultShowError: true
  }
}

/** 应用配置。 */
export const APP_CONFIG: AppConfig = {
  name: "Taro App",
  version: "1.0.0",
  description: "面向后续业务场景的基础版多端框架",
  locale: "zh-CN",
  debug: ENV.isDev,
  enableUpdate: true,
  cacheTime: 5 * 60 * 1000,
  autoSaveDraft: false,
  draftSaveInterval: 30 * 1000
}

/** 向后兼容的导出。 */
export const API_BASE_URL = API_CONFIG.baseURL
