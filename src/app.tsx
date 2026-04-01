/*
 * @Author: bbibinbings
 * @Date: 2025-12-12 16:40:33
 * @LastEditors: bbibinbings
 * @LastEditTime: 2026-02-05 09:47:09
 * @FilePath: /taro-app/src/app.tsx
 * @Description: 应用入口组件
 */
import { PropsWithChildren, useEffect } from "react"
import { useLaunch } from "@tarojs/taro"
import { initRouterGuard } from "@/router"
import { routerGuardConfig } from "@/router/config"
import { checkMiniProgramUpdate } from "@/hooks/useMiniProgramUpdate"
import { APP_CONFIG, ENV, MODULE_CONFIG, RESOURCE_CONFIG, ROUTER_CONFIG } from "@/config"
import ErrorBoundary from "@/components/ErrorBoundary"
import { userActions } from "@/store/modules/user"
import "./app.scss"

/**
 * App 根组件
 * - 初始化路由守卫
 * - 检查小程序更新
 * - 错误边界保护
 */
function App({ children }: PropsWithChildren) {
  /**
   * App 启动时初始化
   */
  useLaunch(() => {
    console.log(`[App] ${APP_CONFIG.name} v${APP_CONFIG.version} 启动`)
    console.log(`[App] 环境: ${ENV.mode}`)
    console.log(`[App] 平台: ${ENV.taroEnv}`)
    console.log(`[App] 资源地址: ${RESOURCE_CONFIG.baseURL || "(未配置)"}`)

    if (MODULE_CONFIG.auth.persistUser) {
      userActions.hydrateFromStorage()
      console.log("[App] 用户会话恢复完成")
    }

    // 初始化路由守卫
    if (ROUTER_CONFIG.enableGuard) {
      try {
        initRouterGuard(routerGuardConfig)
        console.log("[App] 路由守卫初始化成功")
      } catch (error) {
        console.error("[App] 路由守卫初始化失败:", error)
      }
    }

    // 小程序更新检查
    if (APP_CONFIG.enableUpdate) {
      try {
        checkMiniProgramUpdate()
      } catch (error) {
        console.warn("[App] 小程序更新检查失败:", error)
      }
    }
  })

  /**
   * 全局错误处理
   */
  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      console.error("[App] 全局错误:", event.error)
      // 可以在这里上报错误到监控平台
    }

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.error("[App] 未捕获的 Promise 错误:", event.reason)
      // 可以在这里上报错误到监控平台
    }

    if (typeof window !== "undefined") {
      window.addEventListener("error", handleError)
      window.addEventListener("unhandledrejection", handleUnhandledRejection)

      return () => {
        window.removeEventListener("error", handleError)
        window.removeEventListener("unhandledrejection", handleUnhandledRejection)
      }
    }
  }, [])

  return (
    <ErrorBoundary
      onError={(error, errorInfo) => {
        console.error("[ErrorBoundary]", error, errorInfo)
        // 可以在这里上报错误
      }}
    >
      {children}
    </ErrorBoundary>
  )
}

export default App
