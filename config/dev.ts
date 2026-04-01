/*
 * @Author: bbibinbings
 * @Date: 2025-12-16 09:48:07
 * @LastEditors: bbibinbings
 * @LastEditTime: 2025-12-16 10:42:18
 * @FilePath: /taro-app/config/dev.ts
 * @Description:
 */
import type { UserConfigExport } from "@tarojs/cli"
import { createPlatformEnv, stringifyEnv } from "./platform"

/**
 * 开发环境平台配置。
 *
 * 约定：
 * - 小程序始终走真实后端地址
 * - H5 开发时请求路径走代理前缀，实际转发由 `config/proxy.ts` 处理
 */
export const devPlatformConfig = {
  /** 小程序 / 微信环境使用的真实接口与资源地址。 */
  weapp: {
    /** 小程序接口根地址。 */
    BASE_URL: "https://api.example.com",
    /** 小程序静态资源地址。 */
    RESOURCE_URL: "",
    /** 小程序字体资源地址。 */
    FONTS_URL: ""
  },
  /** H5 环境使用的真实地址与代理前缀配置。 */
  h5: {
    /** H5 最终会被代理转发到的真实接口地址。 */
    BASE_URL: "https://api.example.com",
    /** H5 开发时接口请求前缀，例如 `/api`。 */
    BASE_URL_PROXY: "/api",
    /** H5 真实资源地址。 */
    RESOURCE_URL: "",
    /** H5 资源代理前缀；为空表示不做代理。 */
    RESOURCE_URL_PROXY: "",
    /** H5 真实字体资源地址。 */
    FONTS_URL: "",
    /** H5 字体代理前缀；为空表示不做代理。 */
    FONTS_URL_PROXY: ""
  }
} as const

/**
 * 开发环境下导出的 Taro 配置片段。
 *
 * 这里主要负责两件事：
 * - 声明当前环境是 `development`
 * - 把平台配置展开成运行时统一消费的环境变量
 */
export default {
  env: {
    /** Taro / 业务运行环境标记 */
    NODE_ENV: stringifyEnv("development"),
    TARO_APP_ENV: stringifyEnv("development"),
    /** 平台配置统一展开为 TARO_APP_* 环境变量 */
    ...createPlatformEnv(devPlatformConfig),
    /** 是否默认携带 Cookie；当前基础框架默认关闭。 */
    ENABLE_COOKIE: stringifyEnv("false")
  },
  /** 小程序端额外配置占位。 */
  mini: {},
  /** H5 端额外配置占位。 */
  h5: {},
  vite: {
    build: {
      /** 开发环境下关闭压缩，方便排查问题。 */
      minify: false
    }
  }
} satisfies UserConfigExport<"vite">
