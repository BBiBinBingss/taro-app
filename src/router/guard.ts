/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: 路由守卫与跳转拦截
 *
 * 用途：
 * - 统一处理登录态校验
 * - 拦截 Taro 原生跳转调用
 * - 提供 `initRouterGuard()` 初始化入口
 *
 * 设计原则：
 * - 只维护“哪些页面需要拦截”
 * - 不再维护白名单和默认全站鉴权
 */

import Taro from "@tarojs/taro"

import type { InternalConfig, NavigateMethod, RouterGuardConfig } from "./types"

/**
 * 路径规范化：
 * - 去掉 query
 * - 去掉开头的 `/`
 */
export function normalizeRoute(input: string): string {
  const value = (input ?? "").trim()
  if (!value) return ""

  const [path] = value.split("?")
  return path.replace(/^\/+/, "")
}

/**
 * 将参数追加到 url query。
 *
 * 规则：
 * - 仅拼接非 `null/undefined` 字段
 * - key/value 都会进行编码
 */
function appendQuery(url: string, params?: Record<string, unknown>): string {
  if (!params || Object.keys(params).length === 0) return url

  const pairs: string[] = []
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue
    pairs.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
  }

  if (pairs.length === 0) return url

  return url.includes("?") ? `${url}&${pairs.join("&")}` : `${url}?${pairs.join("&")}`
}

/**
 * 生成可用于 Taro 跳转 API 的 url。
 *
 * 说明：
 * - 若传入 `pages/xxx/index`，会自动补上前导 `/`
 * - `params` 会被拼到 query 上
 */
export function toUrl(routeOrUrl: string, params?: Record<string, unknown>): string {
  const normalized = normalizeRoute(routeOrUrl)
  const base = normalized.startsWith("pages/") ? `/${normalized}` : routeOrUrl
  return appendQuery(base, params)
}

const defaultIsAuthed: NonNullable<RouterGuardConfig["isAuthed"]> = () => {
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
  protectedList: new Set(),
  loginUrl: "",
  onUnauthed: undefined,
  isAuthed: defaultIsAuthed
}

let interceptorInstalled = false

interface NavigationInterceptorRequest {
  method?: NavigateMethod | string
  args?: unknown[]
}

interface NavigationInterceptorChain {
  requestParams?: NavigationInterceptorRequest
  proceed: (requestParams: NavigationInterceptorRequest) => Promise<unknown>
}

function needsAuth(route: string): boolean {
  const normalized = normalizeRoute(route)
  if (!normalized) return false

  const loginRoute = normalizeRoute(config.loginUrl ?? "")
  if (loginRoute && normalized === loginRoute) return false

  return config.protectedList.has(normalized)
}

/**
 * 跳转前统一鉴权。
 *
 * 返回：
 * - `true`：允许跳转
 * - `false`：已拦截并执行未登录处理
 */
export async function ensureAllowed(to: string): Promise<boolean> {
  const route = normalizeRoute(to)
  if (!needsAuth(route)) return true

  const authed = (config.isAuthed ?? defaultIsAuthed)()
  const passed = typeof (authed as Promise<boolean>)?.then === "function" ? await authed : authed

  if (passed) return true

  const targetUrl = toUrl(route)

  if (config.onUnauthed) {
    await config.onUnauthed(targetUrl)
    return false
  }

  if (config.loginUrl) {
    const loginUrl = toUrl(config.loginUrl, { redirect: encodeURIComponent(targetUrl) })
    if (normalizeRoute(loginUrl) !== route) {
      try {
        await Taro.navigateTo({ url: loginUrl })
      } catch {
        // ignore
      }
    }
    return false
  }

  try {
    Taro.showToast({ title: "请先登录", icon: "none" })
  } catch {
    // ignore
  }

  return false
}

function createNavInterceptor() {
  return async (chain: NavigationInterceptorChain) => {
    const requestParams = chain.requestParams || {}
    const { method, args } = requestParams

    if (method !== "navigateTo" && method !== "redirectTo" && method !== "reLaunch" && method !== "switchTab") {
      return chain.proceed(requestParams)
    }

    const firstArg = Array.isArray(args) ? args[0] : undefined
    const url = (firstArg as { url?: string } | undefined)?.url

    if (!url || typeof url !== "string") {
      return chain.proceed(requestParams)
    }

    const allowed = await ensureAllowed(url)
    if (!allowed) {
      return Promise.reject(new Error("ROUTER_UNAUTHORIZED"))
    }

    return chain.proceed(requestParams)
  }
}

/**
 * 初始化全局路由守卫。
 *
 * 说明：
 * - 可重复调用，后调用会更新配置
 * - Taro 拦截器只会安装一次
 */
export function initRouterGuard(partial?: RouterGuardConfig): void {
  if (partial) {
    config.loginUrl = partial.loginUrl ?? config.loginUrl
    config.onUnauthed = partial.onUnauthed ?? config.onUnauthed
    config.isAuthed = partial.isAuthed ?? config.isAuthed

    if (partial.protectedList) {
      config.protectedList = new Set(partial.protectedList.map(normalizeRoute).filter(Boolean))
    }
  }

  if (interceptorInstalled) return
  interceptorInstalled = true
  Taro.addInterceptor(createNavInterceptor())
}
