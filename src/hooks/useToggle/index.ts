/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: 状态切换 Hook
 */

import { useState, useCallback } from "react"

import type { UseToggleResult } from "./types"

export type { UseToggleResult } from "./types"

/**
 * 状态切换 Hook
 * @param defaultValue 默认值
 */
export function useToggle(defaultValue = false): UseToggleResult<boolean> {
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
