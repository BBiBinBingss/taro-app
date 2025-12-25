import Taro from "@tarojs/taro"

/**
 * 是否为小程序运行环境（微信/支付宝/百度/字节/QQ/JD 等）。
 */
export function isMiniProgramEnv(): boolean {
  const env = Taro.getEnv()
  const miniProgramEnvs: Array<any> = [
    Taro.ENV_TYPE.WEAPP,
    Taro.ENV_TYPE.ALIPAY,
    Taro.ENV_TYPE.SWAN,
    Taro.ENV_TYPE.TT,
    Taro.ENV_TYPE.QQ,
    Taro.ENV_TYPE.JD
  ]

  return miniProgramEnvs.includes(env)
}
