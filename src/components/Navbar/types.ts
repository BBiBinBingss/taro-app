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
  title?: string

  /** 是否固定在顶部(支持 H5 与小程序) @default false */
  fixed?: boolean

  /** 标题与图标颜色 @default "#333" */
  color?: string

  /** 背景颜色或背景样式 @default "transparent" */
  background?: string

  /** 是否显示返回按钮 @default true */
  showBack?: boolean

  /** 自定义返回路径(优先级低于 onBack) */
  backPath?: string

  /** 自定义返回回调(优先级最高) */
  onBack?: () => void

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

  /** 是否使用系统 statusBarHeight 覆盖安全区 @default true */
  useSystemSafeArea?: boolean
}
