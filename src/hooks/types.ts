/*
 * @Author: bbibinbings
 * @Date: 2026-02-04
 * @Description: 自定义 Hooks 相关的类型定义
 */

import type { RequestConfig } from "@/utils/types"

/**
 * ============ useRequest Hook ============
 */

/**
 * 请求 Hook 配置选项
 * @template T - 响应数据类型
 * @template P - 请求参数类型
 */
export interface UseRequestOptions<T = any, P extends any[] = any[]> extends RequestConfig {
  /** 是否手动触发(true: 不自动请求, false: 自动请求) */
  manual?: boolean
  /** 默认数据 */
  defaultData?: T
  /** 请求成功回调 */
  onSuccess?: (data: T, params: P) => void | Promise<void>
  /** 请求失败回调 */
  onError?: (error: any, params: P) => void | Promise<void>
  /** 请求完成回调(无论成功失败) */
  onFinally?: (params: P) => void | Promise<void>
  /** 防抖延迟时间(毫秒) */
  debounceWait?: number
  /** 轮询间隔(毫秒), 0 表示不轮询 */
  pollingInterval?: number
  /** 是否在组件卸载时取消请求 */
  cancelOnUnmount?: boolean
  /** 最多重试次数 */
  retryCount?: number
  /** 重试延迟(毫秒) */
  retryDelay?: number
}

/**
 * 请求 Hook 返回值
 * @template T - 响应数据类型
 * @template P - 请求参数类型
 */
export interface UseRequestResult<T = any, P extends any[] = any[]> {
  /** 响应数据 */
  data: T | undefined
  /** 加载状态 */
  loading: boolean
  /** 错误信息 */
  error: any
  /** 手动触发请求 */
  run: (...params: P) => Promise<T | undefined>
  /** 修改数据(支持函数式更新) */
  mutate: (data: T | ((oldData: T | undefined) => T)) => void
  /** 刷新数据(使用上次参数重新请求) */
  refresh: () => Promise<T | undefined>
  /** 取消请求 */
  cancel: () => void
}

/**
 * ============ useToggle Hook ============
 */

/**
 * 切换状态 Hook 返回值
 */
export interface UseToggleResult<T extends boolean | any = boolean> {
  /** 当前状态 */
  state: T
  /** 切换状态 */
  toggle: () => void
  /** 设置为 true */
  setTrue: () => void
  /** 设置为 false */
  setFalse: () => void
  /** 设置为指定值 */
  set: (value: T) => void
}

/**
 * ============ useDebounce Hook ============
 */

/**
 * 防抖 Hook 返回值
 * @template T - 防抖值的类型
 */
export interface UseDebounceResult<T> {
  /** 防抖后的值 */
  value: T
  /** 立即调用防抖函数 */
  flush: () => void
  /** 取消防抖 */
  cancel: () => void
}

/**
 * ============ useCountdown Hook ============
 */

/**
 * 倒计时配置选项
 */
export interface UseCountdownOptions {
  /** 倒计时结束回调 */
  onEnd?: () => void
  /** 每次计时变化回调 */
  onTick?: (seconds: number) => void
  /** 是否自动开始 */
  autoStart?: boolean
}

/**
 * 倒计时 Hook 返回值
 */
export interface UseCountdownResult {
  /** 剩余秒数 */
  seconds: number
  /** 是否正在计时 */
  isRunning: boolean
  /** 开始倒计时 */
  start: () => void
  /** 暂停倒计时 */
  pause: () => void
  /** 恢复倒计时 */
  resume: () => void
  /** 重置倒计时 */
  reset: () => void
}

/**
 * ============ useMiniProgramUpdate Hook ============
 */

/**
 * 小程序更新信息
 */
export interface MiniProgramUpdateInfo {
  /** 是否有新版本 */
  hasNewVersion: boolean
  /** 强制更新 */
  forceUpdate: boolean
  /** 更新描述 */
  description?: string
}

/**
 * 小程序更新检查 Hook 返回值
 */
export interface UseMiniProgramUpdateResult {
  /** 更新信息 */
  updateInfo: MiniProgramUpdateInfo | null
  /** 检查更新加载状态 */
  loading: boolean
  /** 手动检查更新 */
  checkUpdate: () => Promise<void>
  /** 触发更新 */
  triggerUpdate: () => void
}

/**
 * ============ 其他 Hook 相关类型 ============
 */

/**
 * 任何函数类型
 */
export type AnyFunction = (...args: any[]) => any

/**
 * Hook 依赖数组
 */
export type DependencyList = ReadonlyArray<any>
