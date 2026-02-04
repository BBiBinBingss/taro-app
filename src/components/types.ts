/*
 * @Author: bbibinbings
 * @Date: 2026-02-04
 * @Description: 组件相关的类型定义
 */

import type { ReactNode, CSSProperties } from "react"

/**
 * ============ Navbar 组件类型 ============
 */

/**
 * Navbar 组件 Props
 */
export interface NavbarProps {
  /** 标题文本 */
  title?: string
  /** 是否固定定位 */
  fixed?: boolean
  /** 背景颜色 */
  background?: string
  /** 文字颜色 */
  color?: string
  /** 是否显示返回按钮 */
  showBack?: boolean
  /** 返回按钮点击事件 */
  onBack?: () => void
  /** 右侧内容 */
  right?: ReactNode
  /** 左侧内容 */
  left?: ReactNode
  /** 自定义样式 */
  style?: CSSProperties
  /** 自定义类名 */
  className?: string
  /** 是否显示底部边框 */
  showBorder?: boolean
  /** 底部边框颜色 */
  borderColor?: string
  /** 安全区域适配 */
  safeArea?: boolean
  /** z-index */
  zIndex?: number
}

/**
 * ============ ErrorBoundary 组件类型 ============
 */

/**
 * 错误信息
 */
export interface ErrorInfo {
  /** 错误堆栈信息 */
  componentStack: string | null
}

/**
 * ErrorBoundary 组件 Props
 */
export interface ErrorBoundaryProps {
  /** 子组件 */
  children?: ReactNode
  /** 错误回调 */
  onError?: (error: Error, info: ErrorInfo) => void
  /** 错误 UI 回调 */
  fallback?: (error: Error, retry: () => void) => ReactNode
  /** 是否在开发环境显示错误堆栈 */
  showStack?: boolean
  /** 错误恢复回调 */
  onReset?: () => void
  /** 是否自动重新尝试 */
  autoRetry?: boolean
  /** 自动重试次数 */
  maxRetries?: number
  /** 自动重试延迟(毫秒) */
  retryDelay?: number
}

/**
 * ErrorBoundary 组件状态
 */
export interface ErrorBoundaryState {
  /** 是否有错误 */
  hasError: boolean
  /** 错误对象 */
  error: Error | null
  /** 错误信息 */
  errorInfo: ErrorInfo | null
  /** 重试次数 */
  retryCount: number
}

/**
 * ============ 通用组件类型 ============
 */

/**
 * 加载组件 Props
 */
export interface LoadingProps {
  /** 是否显示 */
  visible?: boolean
  /** 加载文本 */
  text?: string
  /** 自定义样式 */
  style?: CSSProperties
  /** 自定义类名 */
  className?: string
}

/**
 * 空状态组件 Props
 */
export interface EmptyProps {
  /** 是否显示 */
  visible?: boolean
  /** 标题 */
  title?: string
  /** 描述文本 */
  description?: string
  /** 图片 URL */
  image?: string
  /** 行为按钮文本 */
  actionText?: string
  /** 行为按钮点击事件 */
  onAction?: () => void
  /** 自定义样式 */
  style?: CSSProperties
  /** 自定义类名 */
  className?: string
}

/**
 * 错误状态组件 Props
 */
export interface ErrorStateProps {
  /** 是否显示 */
  visible?: boolean
  /** 错误标题 */
  title?: string
  /** 错误描述 */
  description?: string
  /** 错误代码 */
  errorCode?: number | string
  /** 重试按钮文本 */
  retryText?: string
  /** 重试点击事件 */
  onRetry?: () => void
  /** 返回按钮文本 */
  backText?: string
  /** 返回点击事件 */
  onBack?: () => void
  /** 自定义样式 */
  style?: CSSProperties
  /** 自定义类名 */
  className?: string
}

/**
 * 模态对话框 Props
 */
export interface ModalProps {
  /** 是否显示 */
  visible: boolean
  /** 标题 */
  title?: string
  /** 内容 */
  content?: ReactNode
  /** 确认按钮文本 */
  confirmText?: string
  /** 取消按钮文本 */
  cancelText?: string
  /** 确认按钮点击事件 */
  onConfirm?: () => void | Promise<void>
  /** 取消按钮点击事件 */
  onCancel?: () => void
  /** 关闭回调 */
  onClose?: () => void
  /** 是否显示取消按钮 */
  showCancel?: boolean
  /** 是否禁用确认按钮 */
  confirmDisabled?: boolean
  /** 确认按钮加载状态 */
  confirmLoading?: boolean
  /** 自定义样式 */
  style?: CSSProperties
  /** 自定义类名 */
  className?: string
}

/**
 * 通知消息 Props
 */
export interface ToastProps {
  /** 消息文本 */
  message: string
  /** 消息类型 */
  type?: "success" | "error" | "warning" | "info"
  /** 显示时长(毫秒) */
  duration?: number
  /** 位置 */
  position?: "top" | "center" | "bottom"
  /** 自定义样式 */
  style?: CSSProperties
  /** 自定义类名 */
  className?: string
}

/**
 * ============ 列表/表格组件类型 ============
 */

/**
 * 列定义
 */
export interface ColumnDef<T = any> {
  /** 列 Key(唯一标识) */
  key: string
  /** 列标题 */
  title: string
  /** 数据字段 */
  dataIndex: string
  /** 列宽 */
  width?: number | string
  /** 是否排序 */
  sortable?: boolean
  /** 是否显示 */
  visible?: boolean
  /** 自定义渲染 */
  render?: (value: any, record: T, index: number) => ReactNode
  /** 对齐方式 */
  align?: "left" | "center" | "right"
}

/**
 * 表格 Props
 */
export interface TableProps<T = any> {
  /** 数据源 */
  dataSource: T[]
  /** 列定义 */
  columns: ColumnDef<T>[]
  /** 是否加载中 */
  loading?: boolean
  /** 是否分页 */
  pagination?: boolean
  /** 每页数量 */
  pageSize?: number
  /** 当前页码 */
  current?: number
  /** 是否可选择 */
  selectable?: boolean
  /** 选中行 Keys */
  selectedKeys?: string[]
  /** 行点击事件 */
  onRowClick?: (record: T, index: number) => void
  /** 行选择事件 */
  onSelectChange?: (selectedKeys: string[]) => void
  /** 自定义样式 */
  style?: CSSProperties
  /** 自定义类名 */
  className?: string
}
