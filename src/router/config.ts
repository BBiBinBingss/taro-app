import { ROUTER_CONFIG } from "@/config"
import { protectedList as generatedProtectedList } from "@/routes.meta.generated"
import type { RouterGuardConfig } from "./types"

/**
 * 路由守卫配置。
 *
 * 当前约定非常简单：
 * - 只需要维护哪些页面要拦截
 * - 未配置的页面默认直接放行
 */
export const routerGuardConfig: RouterGuardConfig = {
  protectedList: [...generatedProtectedList],
  // 未登录时统一跳转到登录页
  loginUrl: ROUTER_CONFIG.LOGIN_PATH
}
