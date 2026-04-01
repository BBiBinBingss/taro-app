/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: 登录态动作守卫 Hook
 */

import { useCallback } from "react"

import { ROUTER_CONFIG } from "@/config"
import { router } from "@/router"
import { useStore } from "@/store"
import type { UserStore } from "@/store/modules/user/index"

import type { UseAuthActionOptions } from "./types"

export type { UseAuthActionOptions } from "./types"

/**
 * 对某个业务动作包一层登录态守卫。
 */
export function useAuthAction<TArgs extends unknown[], TResult = unknown>(
  action: (...args: TArgs) => TResult | Promise<TResult>,
  options: UseAuthActionOptions = {}
) {
  const token = useStore<UserStore, string | null>("user", state => state.token)
  const { loginUrl = ROUTER_CONFIG.LOGIN_PATH, onUnauthed, isAuthed } = options

  return useCallback(
    async (...args: TArgs) => {
      const passed = typeof isAuthed === "function" ? await isAuthed() : Boolean(token)

      if (!passed) {
        if (onUnauthed) {
          await onUnauthed()
          return undefined
        }

        await router.to(loginUrl)
        return undefined
      }

      return action(...args)
    },
    [action, isAuthed, loginUrl, onUnauthed, token]
  )
}
