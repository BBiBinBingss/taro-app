/*
 * @Author: bbibinbings
 * @Date: 2025-12-12 16:40:33
 * @LastEditors: bbibinbings
 * @LastEditTime: 2025-12-16 16:41:21
 * @FilePath: /taro-app/src/app.ts
 * @Description:
 */
import { PropsWithChildren } from "react"
import { useLaunch } from "@tarojs/taro"
import { Provider } from "react-redux"
import store from "./store"

import "./app.scss"

function App({ children }: PropsWithChildren<any>) {
  useLaunch(() => {
    console.log("App launched.")
  })

  // children 是将要会渲染的页面
  return <Provider store={store}>{children}</Provider>
}

export default App
