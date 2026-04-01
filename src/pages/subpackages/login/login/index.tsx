/*
 * @Author: bbibinbings
 * @Date: 2025-12-25 09:38:05
 * @LastEditors: bbibinbings
 * @LastEditTime: 2026-04-01
 * @FilePath: /taro-app/src/pages/subpackages/login/login/index.tsx
 * @Description: 登录页基础示例
 *
 * 用途：
 * - 作为框架默认登录页占位实现
 * - 演示登录成功后写入用户态并回跳的基础闭环
 */
import { View, Text } from "@tarojs/components"
import { useLoad, useRouter } from "@tarojs/taro"
import { Button } from "@taroify/core"

import { mockLogin } from "@/api/user"
import { ROUTER_CONFIG } from "@/config"
import { router } from "@/router"
import { userActions } from "@/store/modules/user"
import { showSuccess } from "@/utils/ui"
import { getRedirectUrl } from "@/utils/url"

import "./index.scss"

export default function Login() {
  const routerInfo = useRouter()

  const handleMockLogin = async () => {
    const result = await mockLogin({
      username: "demo_user",
      password: "123456"
    })

    userActions.setSession({
      token: result.token,
      profile: result.userInfo
    })

    showSuccess("登录成功")

    const redirect = getRedirectUrl(`login?redirect=${routerInfo.params?.redirect || ""}`) || ROUTER_CONFIG.HOME_PATH
    await router.relaunch(redirect)
  }

  useLoad(() => {
    console.log("[Login] 页面加载")
  })

  return (
    <View className="page-login">
      <View className="page-login__card">
        <Text className="page-login__title">基础框架登录页</Text>
        <Text className="page-login__desc">这里保留一套最小可用的登录闭环，后续你只需要替换成真实业务登录接口即可。</Text>

        <Button color="primary" block onClick={handleMockLogin}>
          模拟登录并进入业务页
        </Button>
      </View>
    </View>
  )
}
