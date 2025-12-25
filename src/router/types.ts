export type NavigateMethod = "navigateTo" | "redirectTo" | "reLaunch" | "switchTab"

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

export type ToOptions = {
  /** 跳转参数，会被拼到 url query 上 */
  params?: Record<string, any>
}
