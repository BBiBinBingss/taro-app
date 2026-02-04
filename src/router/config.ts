import type { RouterGuardConfig } from "@/types"
import routesMeta from "@/routes.meta.generated"

export const routerGuardConfig: RouterGuardConfig = {
  // 默认不开启“全站鉴权”，仅 protectedList 中的页面需要登录
  requireAuthByDefault: false,
  // 自动从各页面 index.config.ts 的 `routeMeta.auth` 汇总生成
  whiteList: routesMeta.whiteList,
  protectedList: routesMeta.protectedList,
  // 未登录跳转地址（也建议在对应页面配置为 public）
  loginUrl: "pages/subpackages/login/login/index"
}
