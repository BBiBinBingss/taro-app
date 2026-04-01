/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: useCountdown Hook 类型定义
 */

export interface UseCountdownOptions {
  onEnd?: () => void
  onTick?: (seconds: number) => void
  autoStart?: boolean
}

export interface UseCountdownResult {
  seconds: number
  isRunning: boolean
  start: () => void
  pause: () => void
  resume: () => void
  reset: () => void
}
