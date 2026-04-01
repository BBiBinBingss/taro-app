/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: 倒计时 Hook
 */

import { useState, useEffect, useCallback, useRef } from "react"

import type { UseCountdownOptions, UseCountdownResult } from "./types"

export type { UseCountdownOptions, UseCountdownResult } from "./types"

/**
 * 倒计时 Hook
 * @param initialSeconds 初始秒数
 * @param options 配置项
 */
export function useCountdown(initialSeconds: number, options: UseCountdownOptions = {}): UseCountdownResult {
  const { onEnd } = options

  const [seconds, setSeconds] = useState(initialSeconds)
  const [isRunning, setIsRunning] = useState(false)
  const timerRef = useRef<NodeJS.Timeout>()

  const start = useCallback(() => {
    setIsRunning(true)
  }, [])

  const pause = useCallback(() => {
    setIsRunning(false)
    if (timerRef.current) {
      clearInterval(timerRef.current)
    }
  }, [])

  const resume = useCallback(() => {
    setIsRunning(true)
  }, [])

  const reset = useCallback(() => {
    setSeconds(initialSeconds)
    setIsRunning(false)
    if (timerRef.current) {
      clearInterval(timerRef.current)
    }
  }, [initialSeconds])

  useEffect(() => {
    if (isRunning && seconds > 0) {
      timerRef.current = setInterval(() => {
        setSeconds(prev => {
          if (prev <= 1) {
            setIsRunning(false)
            onEnd?.()
            return 0
          }
          return prev - 1
        })
      }, 1000)

      return () => {
        if (timerRef.current) {
          clearInterval(timerRef.current)
        }
      }
    }
  }, [isRunning, seconds, onEnd])

  return {
    seconds,
    isRunning,
    start,
    pause,
    resume,
    reset
  }
}
