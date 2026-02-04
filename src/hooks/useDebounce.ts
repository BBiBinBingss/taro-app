/*
 * @Author: bbibinbings
 * @Date: 2026-02-04
 * @LastEditors: bbibinbings
 * @LastEditTime: 2026-02-04 00:00:00
 * @FilePath: /taro-app/src/hooks/useDebounce.ts
 * @Description: 防抖 Hook
 */

import { useState, useEffect } from "react"

/**
 * 防抖 Hook
 * @param value 要防抖的值
 * @param delay 延迟时间(ms)
 */
export function useDebounce<T>(value: T, delay: number): T {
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
