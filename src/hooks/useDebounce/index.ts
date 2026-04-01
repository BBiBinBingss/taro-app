/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: 防抖 Hook
 */

import { useState, useEffect } from "react"

import type { UseDebounceResult } from "./types"

export type { UseDebounceResult } from "./types"

/**
 * 防抖 Hook
 * @param value 要防抖的值
 * @param delay 延迟时间(ms)
 */
export function useDebounce<T>(value: T, delay: number): UseDebounceResult<T> {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(timer)
    }
  }, [value, delay])

  return debouncedValue
}
