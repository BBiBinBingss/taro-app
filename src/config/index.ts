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

/**
 * 兼容运行时环境变量结构：
 * - 浏览器端可能来自注入后的 `globalThis.process.env`
 * - 构建期 / Node 端来自原生 `process.env`
 */
type SafeProcessEnv = Partial<Record<string, string | undefined>>

/**
 * 兼容多端运行时的环境变量读取。
 *
 * 说明：
 * - H5 运行时优先从注入到 `globalThis.process.env` 的值里取
 * - Node / 构建期再回退到 `process.env`
 */
const SAFE_PROCESS_ENV: SafeProcessEnv =
  typeof globalThis !== "undefined" && "process" in globalThis
    ? ((globalThis as { process?: { env?: SafeProcessEnv } }).process?.env ?? {})
    : {}

/** 统一读取环境变量值。 */
const getEnvValue = (key: string) => SAFE_PROCESS_ENV[key] ?? process.env[key]

/** 从多个候选值里取第一个非空值。 */
const pickFirstNonEmpty = (...values: Array<string | undefined>) => values.find(value => Boolean(value)) ?? ""

/** 地址统一补齐尾部 `/`，避免后续拼接路径时重复处理。 */
const withTrailingSlash = (value: string) => {
  if (!value) return ""
  return value.endsWith("/") ? value : `${value}/`
}

/**
 * 解析当前运行模式。
 *
 * 当前项目只收敛三种模式：
 * - `development`
 * - `test`
 * - `production`
 */
const resolveMode = (): RuntimeMode => {
  const current = String(getEnvValue("NODE_ENV") || "development")

  if (current === "production" || current === "test") {
    return current
  }

  return "development"
}

/** 当前 Taro 平台，例如 `h5`、`weapp`。 */
const TARO_ENV = String(getEnvValue("TARO_ENV") || "")
const CURRENT_MODE = resolveMode()
/** 业务环境标记，优先使用 `TARO_APP_ENV`。 */
const CURRENT_APP_ENV = String(getEnvValue("TARO_APP_ENV") || CURRENT_MODE)
/** 是否为 H5 运行环境。 */
const IS_H5 = TARO_ENV === "h5"
/** 是否为微信小程序运行环境。 */
const IS_WEAPP = TARO_ENV === "weapp"
/** 是否为任意小程序环境。 */
const IS_MINI = !IS_H5

/** 环境信息。 */
export const ENV: EnvironmentInfo = {
  /** 是否开发环境。 */
  isDev: CURRENT_MODE === "development",
  /** 是否测试环境。 */
  isTest: CURRENT_MODE === "test",
  /** 是否生产环境。 */
  isProd: CURRENT_MODE === "production",
  /** 当前环境名（兼容旧命名）。 */
  env: CURRENT_MODE,
  /** 当前运行模式。 */
  mode: CURRENT_MODE,
  /** 业务环境名。 */
  appEnv: CURRENT_APP_ENV,
  /** Taro 当前平台名。 */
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
    /**
     * H5 API 地址选择顺序：
     * 1. 开发环境优先走 `TARO_APP_H5_BASE_URL_PROXY`（例如 `/api`）
     * 2. 再回退到 H5 真实地址
     * 3. 最后使用兼容兜底地址
     */
    apiBaseURL: withTrailingSlash(
      pickFirstNonEmpty(
        ENV.isDev ? getEnvValue("TARO_APP_H5_BASE_URL_PROXY") : undefined,
        getEnvValue("TARO_APP_H5_BASE_URL"),
        getEnvValue("TARO_APP_BASE_URL"),
        getEnvValue("API_BASE_URL")
      )
    ),
    /** H5 资源地址同样优先取代理前缀，其次取真实资源地址。 */
    resourceURL: withTrailingSlash(
      pickFirstNonEmpty(
        ENV.isDev ? getEnvValue("TARO_APP_H5_RESOURCE_URL_PROXY") : undefined,
        getEnvValue("TARO_APP_H5_RESOURCE_URL"),
        getEnvValue("TARO_APP_RESOURCE_URL")
      )
    ),
    /** H5 字体地址同样支持开发代理前缀。 */
    fontsURL: withTrailingSlash(
      pickFirstNonEmpty(
        ENV.isDev ? getEnvValue("TARO_APP_H5_FONTS_URL_PROXY") : undefined,
        getEnvValue("TARO_APP_H5_FONTS_URL"),
        getEnvValue("TARO_APP_FONTS_URL")
      )
    )
  },
  weapp: {
    /**
     * 微信小程序始终走真实地址，不读 H5 代理前缀。
     *
     * 读取顺序：
     * - 优先专用的 `WEAPP` 配置
     * - 再回退到 `MINI` 兼容配置
     * - 最后使用公共兜底地址
     */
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
    /** 其他小程序平台与 `weapp` 共享同一套真实地址配置。 */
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

/** 根据当前运行平台选择实际生效的一组配置。 */
const currentPlatformConfig = ENV.isH5 ? PLATFORM_CONFIG.h5 : PLATFORM_CONFIG.weapp

/** API 配置。 */
export const API_CONFIG: ApiConfig = {
  /** 当前平台最终使用的 API 根地址。 */
  baseURL: currentPlatformConfig.apiBaseURL,
  /** 默认请求超时时间。 */
  timeout: 10000,
  /** 开发环境默认打开请求日志。 */
  enableLog: ENV.isDev,
  /** 是否启用失败重试。 */
  retry: false,
  /** 重试次数。 */
  retryCount: 0,
  /** 重试间隔。 */
  retryDelay: 0
}

/** 资源配置。 */
export const RESOURCE_CONFIG: ResourceConfig = {
  /** 资源根地址。 */
  baseURL: currentPlatformConfig.resourceURL,
  /** 静态资源地址，当前与 baseURL 保持一致。 */
  staticURL: currentPlatformConfig.resourceURL,
  /** 字体资源地址。 */
  fontsURL: currentPlatformConfig.fontsURL
}

/** 存储 Key 常量。 */
export const STORAGE_KEYS: StorageKeysConfig = {
  /** 登录凭证缓存 key。 */
  TOKEN: "token",
  /** 用户信息缓存 key。 */
  USER_INFO: "userInfo",
  /** 语言缓存 key。 */
  LANGUAGE: "language",
  /** 当前业务环境缓存 key。 */
  APP_ENV: "appEnv"
}

/** 路由配置。 */
export const ROUTER_CONFIG: RouterConfig = {
  /** 登录页路径。 */
  LOGIN_PATH: "pages/subpackages/login/login/index",
  /** 首页路径。 */
  HOME_PATH: "pages/index/index",
  /** 需要鉴权的路由，默认留空，交给自动生成或业务注入。 */
  protectedRoutes: [],
  /** 公共路由列表，默认留空。 */
  publicRoutes: [],
  /** 是否开启路由守卫。 */
  enableGuard: true
}

/** 模块能力开关。 */
export const MODULE_CONFIG: ModuleConfig = {
  auth: {
    /** 是否持久化用户信息。 */
    persistUser: true,
    /** 是否启用登录拦截。 */
    enableGuard: true
  },
  request: {
    /** 是否开启请求日志。 */
    enableLog: ENV.isDev,
    /** 请求失败时是否默认弹出错误提示。 */
    defaultShowError: true
  }
}

/** 应用配置。 */
export const APP_CONFIG: AppConfig = {
  /** 应用名称。 */
  name: "Taro App",
  /** 应用版本。 */
  version: "1.0.0",
  /** 应用描述。 */
  description: "面向后续业务场景的基础版多端框架",
  /** 默认语言。 */
  locale: "zh-CN",
  /** 开发环境下默认开启调试。 */
  debug: ENV.isDev,
  /** 是否开启小程序更新检查。 */
  enableUpdate: true,
  /** 缓存时间。 */
  cacheTime: 5 * 60 * 1000,
  /** 是否自动保存草稿。 */
  autoSaveDraft: false,
  /** 草稿自动保存间隔。 */
  draftSaveInterval: 30 * 1000
}

/** 向后兼容的导出。 */
export const API_BASE_URL = API_CONFIG.baseURL
