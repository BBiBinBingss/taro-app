/*
 * @Author: bbibinbings
 * @Date: 2026-02-04
 * @Description: 路由系统类型定义(扩展)
 */

/**
 * ============ 基础类型 ============
 */

/** 导航方法类型 */
export type NavigateMethod = "navigateTo" | "redirectTo" | "reLaunch" | "switchTab"

/**
 * ============ 路由守卫 ============
 */

/** 路由守卫配置 */
export type RouterGuardConfig = {
  /**
   * 默认是否都需要鉴权（白名单放行）。
   * - true：除白名单外，默认都要登录
   * - false：仅 protectedList 内的页面才需要登录
   */
  requireAuthByDefault?: boolean
  /**
   * 公开页面（不鉴权）。
   * 支持："pages/x/index" 或 "/pages/x/index"（内部会做路径规范化）
   */
  whiteList?: string[]
  /**
   * 需要鉴权的页面。
   * 支持："pages/x/index" 或 "/pages/x/index"（内部会做路径规范化）
   */
  protectedList?: string[]
  /**
   * 未登录跳转地址（如："/pages/login/index"）。
   * - 为空：仅提示并阻止跳转
   * - 有值：未登录时会 navigateTo 到该页面，并带上 redirect 参数
   */
  loginUrl?: string
  /**
   * 自定义鉴权逻辑。
   * 默认实现：优先读取 Taro storage 的 token（小程序/多端），再兜底读取 localStorage.token（H5）
   */
  isAuthed?: () => boolean | Promise<boolean>
  /**
   * 未登录时的自定义处理（优先于 loginUrl）。
   * 典型用法：弹窗、打点、或者跳转到自定义登录页。
   */
  onUnauthed?: (toUrl: string) => void | Promise<void>
}

/**
 * ============ 导航选项 ============
 */

/** 导航参数 */
export type ToOptions = {
  /** 跳转参数，会被拼到 url query 上 */
  params?: Record<string, any>
}

/**
 * ============ 扩展类型 ============
 */

/**
 * 路由元信息(页面级)
 */
export interface RouteMeta {
  /** 页面标题 */
  title?: string
  /** 是否需要认证 */
  auth?: "public" | "protected" | "admin"
  /** 需要的权限 */
  permissions?: string[]
  /** 是否隐藏导航 */
  hideNav?: boolean
  /** 自定义数据 */
  [key: string]: any
}

/**
 * 路由定义
 */
export interface RouteDefinition {
  /** 路由路径 */
  path: string
  /** 页面名称 */
  name?: string
  /** 页面标题 */
  title?: string
  /** 路由元信息 */
  meta?: RouteMeta
}

/**
 * 路由历史记录
 */
export interface HistoryRecord {
  /** 页面路径 */
  path: string
  /** 页面名称 */
  name?: string
  /** 查询参数 */
  query?: Record<string, any>
  /** 访问时间戳 */
  timestamp: number
}

/**
 * 路由状态
 */
export interface RouteState {
  /** 当前路由 */
  current: string
  /** 上一个路由 */
  previous?: string
  /** 历史记录 */
  history: HistoryRecord[]
}

/**
 * 路由错误
 */
export interface RouteError {
  /** 错误代码 */
  code: number
  /** 错误消息 */
  message: string
  /** 路由路径 */
  path: string
}

/**
 * 路由事件
 */
export interface RouteEvent {
  /** 事件类型 */
  type: "before" | "after" | "error"
  /** 从路由 */
  from?: string
  /** 到路由 */
  to: string
  /** 时间戳 */
  timestamp: number
}

/**
 * 内部路由配置（与用户传入的配置结构不同，确保所有必要字段都有默认值）
 *
 * 说明：
 * - 从 RouterGuardConfig 中提取并补全 requireAuthByDefault
 * - 保留可选的 loginUrl, onUnauthed, isAuthed
 * - 添加集合类型以便在路由守卫中快速查找
 */
export interface InternalConfig
  extends
    Required<Pick<RouterGuardConfig, "requireAuthByDefault">>,
    Pick<RouterGuardConfig, "loginUrl" | "onUnauthed" | "isAuthed"> {
  /** 白名单中的路由集合（快速查找） */
  whiteList: Set<string>
  /** 受保护路由集合（快速查找） */
  protectedList: Set<string>
}
