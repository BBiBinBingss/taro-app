/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: useRequest Hook 类型定义
 */

import type { RequestConfig } from "@/utils/request/types"

export interface UseRequestOptions<T = any, P extends any[] = any[]> extends RequestConfig {
  manual?: boolean
  defaultData?: T
  onSuccess?: (data: T, params: P) => void | Promise<void>
  onError?: (error: any, params: P) => void | Promise<void>
  onFinally?: (params: P) => void | Promise<void>
  debounceWait?: number
  pollingInterval?: number
  cancelOnUnmount?: boolean
  retryCount?: number
  retryDelay?: number
}

export interface UseRequestResult<T = any, P extends any[] = any[]> {
  data: T | undefined
  loading: boolean
  error: any
  run: (...params: P) => Promise<T | undefined>
  mutate: (data: T | ((oldData: T | undefined) => T)) => void
  refresh: () => Promise<T | undefined>
  cancel: () => void
}
