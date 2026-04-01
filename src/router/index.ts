/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: 路由统一出口
 *
 * 用途：
 * - 暴露对外统一使用的路由 API
 * - 汇总常用路由常量，避免业务侧散落硬编码
 */

import Taro from "@tarojs/taro"

import { ensureAllowed, initRouterGuard, toUrl } from "./guard"
import type { NavigateMethod, RouterInstance, ToOptions } from "./types"

/**
 * 常用页面路由常量。
 *
 * 注意：
 * 这里的值应与 `src/routes.generated.ts` 保持一致。
 */
export const ROUTES = {
  index: "pages/index/index"
} as const

async function callNav(method: NavigateMethod, routeOrUrl: string, options?: ToOptions) {
  const url = toUrl(routeOrUrl, options?.params)
  const allowed = await ensureAllowed(url)
  if (!allowed) return

  return (Taro as Record<NavigateMethod, (options: { url: string }) => Promise<unknown>>)[method]({ url })
}

/**
 * 对外统一路由 API。
 *
 * 示例：
 * - `router.to("pages/index/index")`
 * - `router.redirect("pages/foo/index", { params: { id: 1 } })`
 */
export const router: RouterInstance = {
  to: (routeOrUrl: string, options?: ToOptions) => callNav("navigateTo", routeOrUrl, options),
  redirect: (routeOrUrl: string, options?: ToOptions) => callNav("redirectTo", routeOrUrl, options),
  relaunch: (routeOrUrl: string, options?: ToOptions) => callNav("reLaunch", routeOrUrl, options),
  tab: (routeOrUrl: string, options?: ToOptions) => callNav("switchTab", routeOrUrl, options),
  back: (delta = 1) => Taro.navigateBack({ delta })
}

export { initRouterGuard }
export * from "./types"
