/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: 对话框状态管理 Hook
 */

import { useCallback, useState } from "react"

import type { UseDialogResult } from "./types"

export type { UseDialogResult } from "./types"

/**
 * 通用对话框状态 Hook。
 */
export function useDialog<T = unknown>(initialVisible = false): UseDialogResult<T> {
  const [visible, setVisible] = useState(initialVisible)
  const [payload, setPayload] = useState<T | null>(null)

  const open = useCallback((nextPayload?: T) => {
    if (nextPayload !== undefined) {
      setPayload(nextPayload)
    }
    setVisible(true)
  }, [])

  const close = useCallback(() => {
    setVisible(false)
  }, [])

  const toggle = useCallback(() => {
    setVisible(previous => !previous)
  }, [])

  const reset = useCallback(() => {
    setVisible(false)
    setPayload(null)
  }, [])

  return {
    visible,
    payload,
    open,
    close,
    toggle,
    setPayload,
    reset
  }
}
