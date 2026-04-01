/**
 * 将字符串值转成 Taro 配置所需的 JSON 字符串。
 *
 * 例如：
 * - `development` -> `"development"`
 * - `/api` -> `"/api"`
 */
const stringify = (value: string) => JSON.stringify(value)

/** 小程序侧运行时地址配置。 */
type MiniPlatformConfig = {
  /** 小程序接口根地址。 */
  BASE_URL: string
  /** 小程序静态资源地址。 */
  RESOURCE_URL: string
  /** 小程序字体资源地址。 */
  FONTS_URL: string
}

/** H5 侧运行时地址配置。 */
type H5PlatformConfig = {
  /** H5 真实接口根地址。 */
  BASE_URL: string
  /** H5 开发时使用的接口代理前缀。 */
  BASE_URL_PROXY: string
  /** H5 真实静态资源地址。 */
  RESOURCE_URL: string
  /** H5 开发时使用的资源代理前缀。 */
  RESOURCE_URL_PROXY: string
  /** H5 真实字体资源地址。 */
  FONTS_URL: string
  /** H5 开发时使用的字体代理前缀。 */
  FONTS_URL_PROXY: string
}

/**
 * 双平台原始配置结构。
 *
 * 说明：
 * - `weapp` 代表微信小程序 / mini 端共享配置
 * - `h5` 代表浏览器端配置
 */
export type PlatformEnvConfig = {
  weapp: MiniPlatformConfig
  h5: H5PlatformConfig
}

/**
 * 将平台原始配置展开成项目运行时统一使用的环境变量。
 *
 * 说明：
 * - `WEAPP` / `MINI` 共用同一组真实地址
 * - `H5` 同时保留真实地址与代理前缀地址
 * - `API_BASE_URL` 兜底使用小程序真实地址，避免非 H5 环境拿到 `/api`
 */
export const createPlatformEnv = (platformConfig: PlatformEnvConfig) => ({
  /** 原始平台配置也保留下来，便于构建期继续复用。 */
  weapp: platformConfig.weapp,
  h5: platformConfig.h5,
  /** 微信小程序专用接口地址。 */
  TARO_APP_WEAPP_BASE_URL: stringify(platformConfig.weapp.BASE_URL),
  /** 微信小程序专用资源地址。 */
  TARO_APP_WEAPP_RESOURCE_URL: stringify(platformConfig.weapp.RESOURCE_URL),
  /** 微信小程序专用字体地址。 */
  TARO_APP_WEAPP_FONTS_URL: stringify(platformConfig.weapp.FONTS_URL),
  /** 兼容其他 mini 平台的接口地址。 */
  TARO_APP_MINI_BASE_URL: stringify(platformConfig.weapp.BASE_URL),
  /** 兼容其他 mini 平台的资源地址。 */
  TARO_APP_MINI_RESOURCE_URL: stringify(platformConfig.weapp.RESOURCE_URL),
  /** 兼容其他 mini 平台的字体地址。 */
  TARO_APP_MINI_FONTS_URL: stringify(platformConfig.weapp.FONTS_URL),
  /** H5 真实接口地址。 */
  TARO_APP_H5_BASE_URL: stringify(platformConfig.h5.BASE_URL),
  /** H5 开发代理前缀。 */
  TARO_APP_H5_BASE_URL_PROXY: stringify(platformConfig.h5.BASE_URL_PROXY),
  /** H5 真实资源地址。 */
  TARO_APP_H5_RESOURCE_URL: stringify(platformConfig.h5.RESOURCE_URL),
  /** H5 开发资源代理前缀。 */
  TARO_APP_H5_RESOURCE_URL_PROXY: stringify(platformConfig.h5.RESOURCE_URL_PROXY),
  /** H5 真实字体地址。 */
  TARO_APP_H5_FONTS_URL: stringify(platformConfig.h5.FONTS_URL),
  /** H5 开发字体代理前缀。 */
  TARO_APP_H5_FONTS_URL_PROXY: stringify(platformConfig.h5.FONTS_URL_PROXY),
  /** 兼容兜底接口地址；默认使用小程序真实地址。 */
  API_BASE_URL: stringify(platformConfig.weapp.BASE_URL)
})

/** 对外暴露统一 stringify helper，供 dev/prod 配置直接复用。 */
export const stringifyEnv = stringify
