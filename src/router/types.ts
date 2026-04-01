/*
 * @Author: bbibinbings
 * @Date: 2026-02-04
 * @Description: 路由系统公共类型定义
 *
 * 说明：
 * - 这里只保留当前项目真实使用、且值得复用的公共类型
 * - 已移除历史遗留但未被使用的扩展类型，避免类型文件持续膨胀
 */

/**
 * ============ 基础类型 ============
 */

/** 导航方法类型 */
export type NavigateMethod = "navigateTo" | "redirectTo" | "reLaunch" | "switchTab"

/** query 参数对象。 */
export type RouteParams = Record<string, unknown>

/**
 * ============ 路由守卫 ============
 */

/** 路由守卫配置 */
export type RouterGuardConfig = {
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
  params?: RouteParams
}

/**
 * ============ 页面路由元信息 ============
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
  [key: string]: unknown
}

/**
 * ============ 路由公共实例 ============
 */
export interface RouterInstance {
  /** 普通页面跳转。 */
  to: (routeOrUrl: string, options?: ToOptions) => Promise<unknown> | void
  /** 重定向到新页面。 */
  redirect: (routeOrUrl: string, options?: ToOptions) => Promise<unknown> | void
  /** 关闭所有页面并打开目标页。 */
  relaunch: (routeOrUrl: string, options?: ToOptions) => Promise<unknown> | void
  /** 跳转到 tabBar 页面。 */
  tab: (routeOrUrl: string, options?: ToOptions) => Promise<unknown> | void
  /** 返回上一页。 */
  back: (delta?: number) => Promise<unknown> | void
}

/**
 * 内部路由配置（与用户传入的配置结构不同，确保所有必要字段都有默认值）
 *
 * 说明：
 * - 仅维护受保护路由集合
 * - 保留可选的 loginUrl, onUnauthed, isAuthed
 * - 添加集合类型以便在路由守卫中快速查找
 */
export interface InternalConfig extends Pick<RouterGuardConfig, "loginUrl" | "onUnauthed" | "isAuthed"> {
  /** 受保护路由集合（快速查找） */
  protectedList: Set<string>
}
