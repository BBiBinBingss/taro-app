/*
 * @Author: bbibinbings
 * @Date: 2025-12-16 09:48:07
 * @LastEditors: bbibinbings
 * @LastEditTime: 2025-12-16 10:42:32
 * @FilePath: /taro-app/config/prod.ts
 * @Description:
 */
import type { UserConfigExport } from "@tarojs/cli"
import { createPlatformEnv, stringifyEnv } from "./platform"

/**
 * 生产环境平台配置。
 *
 * 约定：
 * - 小程序走真实生产地址
 * - H5 保留代理前缀定义，便于运行时按平台读取统一配置
 */
export const prodPlatformConfig = {
  /** 小程序 / 微信环境使用的真实生产地址。 */
  weapp: {
    /** 小程序生产接口根地址。 */
    BASE_URL: "https://api.example.com",
    /** 小程序生产静态资源地址。 */
    RESOURCE_URL: "",
    /** 小程序生产字体资源地址。 */
    FONTS_URL: ""
  },
  /** H5 环境使用的真实生产地址与代理前缀定义。 */
  h5: {
    /** H5 生产真实接口地址。 */
    BASE_URL: "https://api.example.com",
    /** H5 使用的接口前缀定义。 */
    BASE_URL_PROXY: "/api",
    /** H5 生产资源地址。 */
    RESOURCE_URL: "",
    /** H5 资源代理前缀定义；为空表示不使用。 */
    RESOURCE_URL_PROXY: "",
    /** H5 生产字体资源地址。 */
    FONTS_URL: "",
    /** H5 字体代理前缀定义；为空表示不使用。 */
    FONTS_URL_PROXY: ""
  }
} as const

/**
 * 生产环境下导出的 Taro 配置片段。
 *
 * 这里主要负责：
 * - 标记当前为 `production`
 * - 输出一套供双端统一消费的环境变量
 * - 开启生产构建压缩与兼容能力
 */
export default {
  env: {
    /** Taro / 业务运行环境标记 */
    NODE_ENV: stringifyEnv("production"),
    TARO_APP_ENV: stringifyEnv("production"),
    /** 平台配置统一展开为 TARO_APP_* 环境变量 */
    ...createPlatformEnv(prodPlatformConfig),
    /** 是否默认携带 Cookie；当前基础框架默认关闭。 */
    ENABLE_COOKIE: stringifyEnv("false")
  },
  /** 小程序端额外配置占位。 */
  mini: {},
  h5: {
    /** 是否开启旧浏览器兼容构建。 */
    legacy: true
  },
  vite: {
    build: {
      /** 生产环境使用 esbuild 压缩提升构建速度。 */
      minify: "esbuild",
      /** 产物向 ES5 目标兼容。 */
      target: "es5"
    }
  }
} satisfies UserConfigExport<"vite">
