/*
 * @Author: bbibinbings
 * @Date: 2025-12-12 16:40:33
 * @LastEditors: bbibinbings
 * @LastEditTime: 2026-01-28 10:19:20
 * @FilePath: /taro-app/src/app.tsx
 * @Description:
 */
import { PropsWithChildren } from "react"
import { useLaunch } from "@tarojs/taro"
import { Provider } from "react-redux"
import store from "./store/index"
import { initRouterGuard } from "@/router"
import { routerGuardConfig } from "@/router/config"
import { checkMiniProgramUpdate } from "@/hooks/useMiniProgramUpdate"
import "./styles/taro-ui.css"
import "./app.scss"

function App({ children }: PropsWithChildren<any>) {
  useLaunch(() => {
    checkMiniProgramUpdate()
    initRouterGuard(routerGuardConfig)
  })

  // children 是将要会渲染的页面
  return <Provider store={store}>{children}</Provider>
}

export default App
