/*
 * @Author: bbibinbings
 * @Date: 2025-12-25 09:38:05
 * @LastEditors: bbibinbings
 * @LastEditTime: 2025-12-25 09:38:22
 * @FilePath: /taro-app/src/pages/subpackages/login/login/index.tsx
 * @Description:
 */
import { View } from "@tarojs/components"
import { useLoad, useDidShow } from "@tarojs/taro"
import "./index.scss"

export default function Login() {
  useLoad(() => {
    // 页面加载
  })

  useDidShow(() => {
    // 页面显示
  })

  return <View className="page-login">登陆模块</View>
}
