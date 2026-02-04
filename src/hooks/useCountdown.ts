/*
 * @Author: bbibinbings
 * @Date: 2026-02-04
 * @LastEditors: bbibinbings
 * @LastEditTime: 2026-02-04 00:00:00
 * @FilePath: /taro-app/src/hooks/useCountdown.ts
 * @Description: 倒计时 Hook
 */

import { useState, useEffect, useCallback, useRef } from "react"

import type { UseCountdownOptions } from "@/types"

/**
 * 倒计时 Hook
 * @param initialSeconds 初始秒数
 * @param options 配置项
 */
export function useCountdown(initialSeconds: number, options: UseCountdownOptions = {}) {
  const { onEnd } = options

  const [seconds, setSeconds] = useState(initialSeconds)
  const [isRunning, setIsRunning] = useState(false)
  const timerRef = useRef<NodeJS.Timeout>()

  /**
   * 开始倒计时
   */
  const start = useCallback(() => {
    setIsRunning(true)
  }, [])

  /**
   * 暂停倒计时
   */
  const pause = useCallback(() => {
    setIsRunning(false)
    if (timerRef.current) {
      clearInterval(timerRef.current)
    }
  }, [])

  /**
   * 重置倒计时
   */
  const reset = useCallback(() => {
    setSeconds(initialSeconds)
    setIsRunning(false)
    if (timerRef.current) {
      clearInterval(timerRef.current)
    }
  }, [initialSeconds])

  /**
   * 倒计时逻辑
   */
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
    reset
  }
}
