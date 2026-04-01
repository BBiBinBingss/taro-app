/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: 数据请求 Hook
 */

import { useState, useEffect, useCallback, useRef } from "react"

import type { UseRequestOptions, UseRequestResult } from "./types"

export type { UseRequestOptions, UseRequestResult } from "./types"

/**
 * 数据请求 Hook
 * @param service 请求函数
 * @param options 配置项
 */
export function useRequest<T, P extends any[] = any[]>(
  service: (...args: P) => Promise<T>,
  options: UseRequestOptions<T, P> = {}
): UseRequestResult<T, P> {
  const {
    manual = false,
    defaultData,
    onSuccess,
    onError,
    onFinally,
    debounceWait = 0,
    pollingInterval = 0,
    cancelOnUnmount = true
  } = options

  const [data, setData] = useState<T | undefined>(defaultData)
  const [loading, setLoading] = useState(!manual)
  const [error, setError] = useState<any>(null)

  const latestParams = useRef<P>()
  const pollingTimer = useRef<NodeJS.Timeout>()
  const debounceTimer = useRef<NodeJS.Timeout>()
  const unmountedRef = useRef(false)
  const cancelRef = useRef(false)

  const runAsync = useCallback(
    async (...params: P): Promise<T | undefined> => {
      latestParams.current = params
      cancelRef.current = false

      if (unmountedRef.current) return undefined

      setLoading(true)
      setError(null)

      try {
        const result = await service(...params)

        if (!unmountedRef.current && !cancelRef.current) {
          setData(result)
          onSuccess?.(result, params)
          return result
        }
      } catch (err) {
        if (!unmountedRef.current && !cancelRef.current) {
          setError(err)
          onError?.(err, params)
        }
      } finally {
        if (!unmountedRef.current && !cancelRef.current) {
          setLoading(false)
          onFinally?.(params)
        }
      }

      return undefined
    },
    [service, onSuccess, onError, onFinally]
  )

  const run = useCallback(
    (...params: P) => {
      if (debounceWait > 0) {
        if (debounceTimer.current) {
          clearTimeout(debounceTimer.current)
        }
        return new Promise<T | undefined>(resolve => {
          debounceTimer.current = setTimeout(() => {
            runAsync(...params).then(resolve)
          }, debounceWait)
        })
      }

      return runAsync(...params)
    },
    [runAsync, debounceWait]
  )

  const refresh = useCallback(() => {
    if (latestParams.current) {
      return run(...latestParams.current)
    }
    return run(...([] as unknown as P))
  }, [run])

  const cancel = useCallback(() => {
    cancelRef.current = true
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current)
    }
    if (pollingTimer.current) {
      clearTimeout(pollingTimer.current)
    }
    setLoading(false)
  }, [])

  const mutate = useCallback((newData: T | ((oldData: T | undefined) => T)) => {
    setData(prevData => (typeof newData === "function" ? (newData as any)(prevData) : newData))
  }, [])

  useEffect(() => {
    unmountedRef.current = false

    if (!manual) {
      run(...([] as unknown as P))
    }

    return () => {
      unmountedRef.current = true
      if (cancelOnUnmount) {
        cancel()
      }
    }
  }, [])

  useEffect(() => {
    if (pollingInterval > 0 && !loading) {
      pollingTimer.current = setTimeout(() => {
        refresh()
      }, pollingInterval)

      return () => {
        if (pollingTimer.current) {
          clearTimeout(pollingTimer.current)
        }
      }
    }
  }, [pollingInterval, loading, refresh])

  return {
    data,
    loading,
    error,
    run,
    mutate,
    refresh,
    cancel
  }
}
