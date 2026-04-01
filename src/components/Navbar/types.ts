/*
 * @Author: bbibinbings
 * @Date: 2025-12-25 15:10:05
 * @LastEditors: bbibinbings
 * @LastEditTime: 2026-02-04 00:00:00
 * @FilePath: /taro-app/src/components/Navbar/types.ts
 * @Description: Navbar 组件类型定义
 */

import type { CSSProperties, ReactNode } from "react"

/**
 * Navbar 组件属性
 */
export interface NavbarProps {
  /** 导航栏标题 */
  title?: ReactNode

  /** 是否固定在顶部(支持 H5 与小程序) @default false */
  fixed?: boolean

  /** 顶部状态下标题与图标颜色 @default "#1F1F1F" */
  color?: string

  /** 顶部状态下背景颜色或背景样式 @default "#ffffff" */
  background?: string

  /** 是否使用透明背景（常用于沉浸式头部） @default false */
  transparent?: boolean

  /** 是否启用滚动态切换；当 `transparent=true` 时默认启用 */
  enableScrollTransition?: boolean

  /** 触发滚动态的阈值(px) @default 8 */
  scrollOffset?: number

  /** 滚动后背景色 @default "#ffffff" */
  scrollBackground?: string

  /** 滚动后标题与图标颜色 @default "#1F1F1F" */
  scrollColor?: string

  /** 是否显示返回按钮 @default true */
  showBack?: boolean

  /** 仅 H5 生效的返回按钮显隐开关 @default true */
  h5ShowBack?: boolean

  /** 是否根据页面栈自动判断返回按钮显示 @default true */
  autoHideBack?: boolean

  /** 自定义返回路径(优先级低于 onBack) */
  backPath?: string

  /** navigateBack 失败后的兜底路径，通常用于首页或 Tab 页 */
  fallbackBackPath?: string

  /** 自定义返回回调(优先级最高) */
  onBack?: () => void | Promise<void>

  /** 返回按钮文案，显示在图标右侧 @default "" */
  backText?: ReactNode

  /** 自定义返回图标 */
  backIcon?: ReactNode

  /** 自定义完整返回区域，优先级高于 `backIcon/backText` */
  backContent?: ReactNode

  /** 返回图标与文字间距 @default "36rpx" */
  backGap?: string

  /** 左侧区域自定义节点；传入后不再使用默认返回按钮 */
  left?: ReactNode

  /** 右侧区域自定义节点(优先级高于 children) */
  right?: ReactNode

  /** 插槽内容(通常用于右侧自定义内容) */
  children?: ReactNode

  /** 胶囊宽度,用于左右侧预留空间 @default "120rpx" */
  capsuleWidth?: string

  /** 自定义类名 */
  className?: string

  /** 自定义样式 */
  style?: CSSProperties

  /** fixed 时是否渲染占位元素撑开页面 @default true */
  placeholder?: boolean

  /** 是否启用安全区适配；优先级高于 `useSystemSafeArea` */
  safeArea?: boolean

  /** 是否使用系统 statusBarHeight 覆盖安全区 @default true */
  useSystemSafeArea?: boolean

  /** 是否显示底部边框 @default false */
  showBorder?: boolean

  /** 底部边框颜色 */
  borderColor?: string

  /** fixed 时的层级 @default 1000 */
  zIndex?: number
}
