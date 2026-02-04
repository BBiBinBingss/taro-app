/*
 * @Author: bbibinbings
 * @Date: 2026-02-04
 * @LastEditors: bbibinbings
 * @LastEditTime: 2026-02-04 00:00:00
 * @FilePath: /taro-app/src/hooks/useToggle.ts
 * @Description: 状态切换 Hook
 */

import { useState, useCallback } from "react"

/**
 * 状态切换 Hook
 * @param defaultValue 默认值
 */
export function useToggle(defaultValue = false) {
  const [state, setState] = useState(defaultValue)

  const toggle = useCallback(() => setState(s => !s), [])
  const setTrue = useCallback(() => setState(true), [])
  const setFalse = useCallback(() => setState(false), [])
  const set = useCallback((value: boolean) => setState(value), [])

  return {
    state,
    toggle,
    setTrue,
    setFalse,
    set
  }
}
