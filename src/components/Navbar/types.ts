/*
 * @Author: bbibinbings
 * @Date: 2025-12-25 15:10:05
 * @LastEditors: bbibinbings
 * @LastEditTime: 2025-12-25 15:10:15
 * @FilePath: /taro-app/src/components/Navbar/types.ts
 * @Description:
 */
export type NavbarTitleAlign = "center" | "left"

/**
 * 无历史可返回时，点击返回的兜底跳转方式。
 * - redirectTo：替换当前页（更像“返回到指定页”）
 * - navigateTo：打开新页（会增加页面栈）
 * - reLaunch：重启到指定页
 * - switchTab：跳转到 tabbar 页面
 */
export type NavbarBackMode = "redirectTo" | "navigateTo" | "reLaunch" | "switchTab"

export interface NavbarProps {
  /** 标题文案 */
  title?: string
  /** 标题对齐方式：居中/靠左 */
  titleAlign?: NavbarTitleAlign

  /** 是否固定在顶部（fixed 定位） */
  fixed?: boolean
  /** fixed 时是否渲染占位，避免页面内容被顶上去 */
  placeholder?: boolean
  /** 是否在顶部加安全区（状态栏高度） */
  safeAreaInsetTop?: boolean

  /** 是否显示左侧返回箭头 */
  leftArrow?: boolean
  /** 点击左侧区域回调；不传则默认 navigateBack */
  onClickLeft?: () => void

  /**
   * 是否在“没有上一页可返回”时自动隐藏返回箭头。
   * - 默认：true
   */
  hideLeftArrowWhenNoBack?: boolean

  /**
   * 自定义“返回目的地”的 url（当没有上一页可返回时作为兜底）。
   * 例："/pages/index/index" 或 "pages/index/index"（按你项目路由规范）
   */
  backUrl?: string

  /** 自定义返回的兜底跳转方式（仅在没有上一页可返回且 backUrl 存在时生效） */
  backMode?: NavbarBackMode

  /** 有上一页时 navigateBack 的 delta（默认 1） */
  backDelta?: number

  /** 右侧文本（与 right 二选一或同时存在，以 right 优先） */
  rightText?: string
  /** 右侧自定义内容 */
  right?: React.ReactNode
  /** 点击右侧区域回调 */
  onClickRight?: () => void

  /** 默认背景色（未滚动到阈值时） */
  backgroundColor?: string
  /** 默认文字颜色（未滚动到阈值时） */
  color?: string

  /** 是否启用“随滚动切换样式” */
  changeOnScroll?: boolean
  /** 滚动阈值（scrollTop > threshold 视为已滚动） */
  scrollThreshold?: number
  /** 已滚动时背景色 */
  scrolledBackgroundColor?: string
  /** 已滚动时文字颜色 */
  scrolledColor?: string
}
