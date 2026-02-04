/*
 * @Author: bbibinbings
 * @Date: 2026-02-04
 * @Description: 配置相关的类型定义
 */

/**
 * ============ 应用配置 ============
 */

/**
 * 环境信息
 */
export interface EnvironmentInfo {
  /** 是否开发环境 */
  isDev: boolean
  /** 是否测试环境 */
  isTest: boolean
  /** 是否生产环境 */
  isProd: boolean
  /** 环境名称 */
  env: "development" | "test" | "production"
  /** 是否为 H5 平台 */
  isH5: boolean
  /** 是否为微信小程序 */
  isWeapp: boolean
  /** 是否为支付宝小程序 */
  isAlipay: boolean
  /** 是否为百度小程序 */
  isSwan: boolean
}

/**
 * API 配置
 */
export interface ApiConfig {
  /** API 基础 URL */
  baseURL: string
  /** 请求超时时间(毫秒) */
  timeout: number
  /** 是否在错误时重试 */
  retry?: boolean
  /** 重试次数 */
  retryCount?: number
  /** 重试延迟(毫秒) */
  retryDelay?: number
}

/**
 * 存储 Keys 配置
 */
export interface StorageKeysConfig {
  /** Token 存储 Key */
  TOKEN: string
  /** 用户信息存储 Key */
  USER_INFO: string
  /** 其他自定义 Keys */
  [key: string]: string
}

/**
 * 路由配置
 */
export interface RouterConfig {
  /** 登录页面路径 */
  LOGIN_PATH: string
  /** 首页路径 */
  HOME_PATH: string
  /** 需要认证的页面列表 */
  protectedRoutes?: string[]
  /** 公开路由列表(不需要认证) */
  publicRoutes?: string[]
}

/**
 * 应用全局配置
 */
export interface AppConfig {
  /** 应用名称 */
  appName: string
  /** 应用版本 */
  version: string
  /** 应用描述 */
  description?: string
  /** 默认语言 */
  locale?: string
  /** 是否启用调试模式 */
  debug?: boolean
  /** API 响应缓存时间(毫秒) */
  cacheTime?: number
  /** 是否启用自动保存草稿 */
  autoSaveDraft?: boolean
  /** 草稿保存间隔(毫秒) */
  draftSaveInterval?: number
}

/**
 * 代理配置
 */
export interface ProxyConfig {
  /** 代理源 */
  source: string
  /** 代理目标 */
  target: string
  /** 是否改变源 */
  changeOrigin?: boolean
  /** 路径重写 */
  pathRewrite?: Record<string, string>
}

/**
 * 日志配置
 */
export interface LogConfig {
  /** 是否启用日志 */
  enabled: boolean
  /** 日志级别 */
  level: "debug" | "info" | "warn" | "error"
  /** 是否输出到控制台 */
  console?: boolean
  /** 是否上报到服务器 */
  remote?: boolean
  /** 远程日志 URL */
  remoteUrl?: string
}

/**
 * ============ 常量配置 ============
 */

/**
 * HTTP 状态码
 */
export interface HttpStatusCodes {
  /** 成功 */
  SUCCESS: 200
  /** 创建成功 */
  CREATED: 201
  /** 请求错误 */
  BAD_REQUEST: 400
  /** 未授权 */
  UNAUTHORIZED: 401
  /** 禁止访问 */
  FORBIDDEN: 403
  /** 未找到 */
  NOT_FOUND: 404
  /** 服务器错误 */
  INTERNAL_SERVER_ERROR: 500
  /** 服务不可用 */
  SERVICE_UNAVAILABLE: 503
}

/**
 * 请求状态
 */
export interface RequestStatus {
  /** 请求中 */
  PENDING: "pending"
  /** 成功 */
  SUCCESS: "success"
  /** 失败 */
  ERROR: "error"
  /** 已取消 */
  CANCELLED: "cancelled"
}

/**
 * 分页大小预设
 */
export interface PaginationSizes {
  SMALL: 10
  MEDIUM: 20
  LARGE: 50
  EXTRA_LARGE: 100
}

/**
 * ============ 完整配置类型 ============
 */

/**
 * 应用完整配置
 */
export interface CompleteConfig {
  env: EnvironmentInfo
  api: ApiConfig
  storage: StorageKeysConfig
  router: RouterConfig
  app: AppConfig
  log?: LogConfig
  proxy?: ProxyConfig[]
}
