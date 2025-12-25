import Taro from "@tarojs/taro"
import type { NavigateMethod, RouterGuardConfig, ToOptions } from "./types"

/**
 * 路由常量（页面路径）
 *
 * 注意：这里的值应与 `src/routes.generated.ts` 里的 pages/subPackages 保持一致。
 * 本项目由 `scripts/gen.ts` 扫描 `src/pages` 下“任意层级目录的 index.tsx”自动生成路由，建议只在此处维护“常用页”常量。
 */
export const ROUTES = {
  index: "pages/index/index"
} as const

type InternalConfig = Required<Pick<RouterGuardConfig, "requireAuthByDefault">> &
  Pick<RouterGuardConfig, "loginUrl" | "onUnauthed" | "isAuthed"> & {
    whiteList: Set<string>
    protectedList: Set<string>
  }

const defaultIsAuthed: NonNullable<RouterGuardConfig["isAuthed"]> = () => {
  // 默认登录态判断：
  // - 优先用 Taro storage（小程序/多端可用）
  // - H5 环境兜底用 localStorage
  try {
    const token = Taro.getStorageSync("token")
    if (token) return true
  } catch {
    // ignore
  }

  try {
    if (typeof localStorage !== "undefined") {
      return !!localStorage.getItem("token")
    }
  } catch {
    // ignore
  }

  return false
}

const config: InternalConfig = {
  // 默认不开启“全站鉴权”，仅 protectedList 中的页面需要登录
  requireAuthByDefault: false,
  // 默认白名单至少放行首页
  whiteList: new Set([normalizeRoute(ROUTES.index)]),
  protectedList: new Set(),
  loginUrl: "",
  onUnauthed: undefined,
  isAuthed: defaultIsAuthed
}

let interceptorInstalled = false

/**
 * 路径规范化：
 * - 去掉 query
 * - 去掉开头的 /
 *
 * 示例：
 * - "/pages/index/index?x=1" -> "pages/index/index"
 * - "pages/index/index" -> "pages/index/index"
 */
function normalizeRoute(input: string): string {
  const v = (input ?? "").trim()
  if (!v) return ""

  // input could be url with query and/or leading slash
  const [path] = v.split("?")
  return path.replace(/^\/+/, "")
}

/**
 * 生成可用于 Taro 跳转 API 的 url。
 * - 若传入的是 "pages/xxx/index" 这种页面路径，会自动补上前导 "/"
 * - params 会被拼到 query 上
 */
function toUrl(routeOrUrl: string, params?: Record<string, any>): string {
  const normalized = normalizeRoute(routeOrUrl)
  const base = normalized.startsWith("pages/") ? `/${normalized}` : routeOrUrl
  return appendQuery(base, params)
}

/**
 * 将 params 追加到 url query。
 * - 仅拼接非 null/undefined 的字段
 * - 会对 key/value 做 encodeURIComponent
 */
function appendQuery(url: string, params?: Record<string, any>): string {
  if (!params || Object.keys(params).length === 0) return url

  const pairs: string[] = []
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue
    pairs.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
  }
  if (pairs.length === 0) return url

  return url.includes("?") ? `${url}&${pairs.join("&")}` : `${url}?${pairs.join("&")}`
}

function needsAuth(route: string): boolean {
  // 鉴权规则（优先级）：
  // 1) 白名单：永远不鉴权
  // 2) 保护名单：永远鉴权
  // 3) 其余：由 requireAuthByDefault 决定
  const r = normalizeRoute(route)
  if (!r) return false
  if (config.whiteList.has(r)) return false
  if (config.protectedList.has(r)) return true
  return config.requireAuthByDefault
}

/**
 * 跳转前统一鉴权：
 * - 允许：返回 true
 * - 不允许：执行未登录策略（onUnauthed / loginUrl / toast）并返回 false
 */
async function ensureAllowed(to: string): Promise<boolean> {
  const route = normalizeRoute(to)
  if (!needsAuth(route)) return true

  const isAuthed = (config.isAuthed ?? defaultIsAuthed)()
  const ok = typeof (isAuthed as any)?.then === "function" ? await (isAuthed as Promise<boolean>) : (isAuthed as boolean)

  if (ok) return true

  // 统一把“目标页”转成带 / 和 query 的 url，供登录页 redirect 回跳
  const toUrlRaw = toUrl(route)

  // 未登录策略：优先走调用方自定义处理
  if (config.onUnauthed) {
    await config.onUnauthed(toUrlRaw)
    return false
  }

  // 次选：如果配置了 loginUrl，则跳登录页并附带 redirect
  if (config.loginUrl) {
    const login = toUrl(config.loginUrl, { redirect: encodeURIComponent(toUrlRaw) })
    // 避免自跳转死循环
    if (normalizeRoute(login) !== route) {
      try {
        await Taro.navigateTo({ url: login })
      } catch {
        // ignore
      }
    }
    return false
  }

  // 兜底：仅提示并阻止跳转
  try {
    Taro.showToast({ title: "请先登录", icon: "none" })
  } catch {
    // ignore
  }
  return false
}

function createNavInterceptor() {
  // Taro 拦截器：用于拦截所有通过 Taro API 触发的跳转
  // （即使有人不走 router.to，直接调用 Taro.navigateTo 也能被拦住）
  return async (chain: any) => {
    const requestParams = chain.requestParams || {}
    const { method, args } = requestParams

    // 仅拦截跳转相关 API
    if (method !== "navigateTo" && method !== "redirectTo" && method !== "reLaunch" && method !== "switchTab") {
      return chain.proceed(requestParams)
    }

    const firstArg = Array.isArray(args) ? args[0] : undefined
    const url = firstArg?.url
    if (!url || typeof url !== "string") {
      return chain.proceed(requestParams)
    }

    const allowed = await ensureAllowed(url)
    if (!allowed) {
      // 返回 reject 可以让调用方在 catch 里感知被拦截（如有需要）
      return Promise.reject(new Error("ROUTER_UNAUTHORIZED"))
    }

    return chain.proceed(requestParams)
  }
}

export function initRouterGuard(partial?: RouterGuardConfig): void {
  // 允许多次调用：后续调用会更新配置，但不会重复安装拦截器
  if (partial) {
    config.requireAuthByDefault = partial.requireAuthByDefault ?? config.requireAuthByDefault
    config.loginUrl = partial.loginUrl ?? config.loginUrl
    config.onUnauthed = partial.onUnauthed ?? config.onUnauthed
    config.isAuthed = partial.isAuthed ?? config.isAuthed

    if (partial.whiteList) {
      config.whiteList = new Set(partial.whiteList.map(normalizeRoute).filter(Boolean))
    }
    if (partial.protectedList) {
      config.protectedList = new Set(partial.protectedList.map(normalizeRoute).filter(Boolean))
    }

    // 防止误配：登录页默认应放行（白名单优先级最高）
    const loginRoute = normalizeRoute(config.loginUrl ?? "")
    if (loginRoute) {
      config.whiteList.add(loginRoute)
    }
  }

  if (interceptorInstalled) return
  interceptorInstalled = true
  Taro.addInterceptor(createNavInterceptor())
}

/**
 * router.* 的底层封装：
 * - 拼接 params
 * - 走 ensureAllowed 做权限拦截
 * - 通过对应的 Taro 跳转方法执行
 */
async function callNav(method: NavigateMethod, routeOrUrl: string, options?: ToOptions) {
  const url = toUrl(routeOrUrl, options?.params)
  const allowed = await ensureAllowed(url)
  if (!allowed) return
  return (Taro as any)[method]({ url })
}

/**
 * 对外路由 API：建议业务代码统一从这里跳转。
 *
 * 示例：
 * - router.to(ROUTES.index)
 * - router.to("pages/foo/index", { params: { id: 1 } })
 */
export const router = {
  to: (routeOrUrl: string, options?: ToOptions) => callNav("navigateTo", routeOrUrl, options),
  redirect: (routeOrUrl: string, options?: ToOptions) => callNav("redirectTo", routeOrUrl, options),
  relaunch: (routeOrUrl: string, options?: ToOptions) => callNav("reLaunch", routeOrUrl, options),
  tab: (routeOrUrl: string, options?: ToOptions) => callNav("switchTab", routeOrUrl, options),
  /** 返回上一页 */
  back: (delta = 1) => Taro.navigateBack({ delta })
}

export type { RouterGuardConfig, ToOptions } from "./types"
