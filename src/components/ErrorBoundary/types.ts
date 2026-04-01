/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: ErrorBoundary 组件类型定义
 */

import type { ReactNode } from "react"

/** 错误信息。 */
export interface ErrorInfo {
  /** React 组件堆栈。 */
  componentStack: string | null
}

/** ErrorBoundary 组件 Props。 */
export interface ErrorBoundaryProps {
  /** 子组件。 */
  children?: ReactNode
  /** 错误回调。 */
  onError?: (error: Error, info: ErrorInfo) => void
  /** 自定义降级 UI。 */
  fallback?: (error: Error, retry: () => void) => ReactNode
  /** 是否展示错误堆栈。 */
  showStack?: boolean
  /** 重置回调。 */
  onReset?: () => void
  /** 是否自动重试。 */
  autoRetry?: boolean
  /** 最大自动重试次数。 */
  maxRetries?: number
  /** 自动重试延迟。 */
  retryDelay?: number
}

/** ErrorBoundary 组件状态。 */
export interface ErrorBoundaryState {
  /** 是否出现错误。 */
  hasError: boolean
  /** 错误对象。 */
  error: Error | null
  /** 错误详情。 */
  errorInfo: ErrorInfo | null
  /** 当前重试次数。 */
  retryCount: number
}
