import { ROUTER_CONFIG } from "@/config"
import type { RouterGuardConfig } from "./types"
import routesMeta from "@/routes.meta.generated"

/**
 * 路由守卫配置。
 *
 * 当前约定非常简单：
 * - 只需要维护哪些页面要拦截
 * - 未配置的页面默认直接放行
 */
export const routerGuardConfig: RouterGuardConfig = {
  // 自动从各页面 index.config.ts 的 `routeMeta.auth` 汇总需要拦截的页面
  protectedList: routesMeta.protectedList,
  // 未登录时统一跳转到登录页
  loginUrl: ROUTER_CONFIG.LOGIN_PATH
}
