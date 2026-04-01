/*
 * @Author: bbibinbings
 * @Date: 2025-12-25 10:32:07
 * @LastEditors: bbibinbings
 * @LastEditTime: 2025-12-25 10:33:54
 * @FilePath: /taro-app/config/proxy.ts
 * @Description:
 */
// H5 开发跨域代理（列表形式，可配置多条）
// 原理：开发环境让前端请求走相对路径（如 /api），由 devServer.proxy 转发到后端域名，从而规避浏览器跨域限制。
// 使用：在数组中追加一项即可，例如：{ prefix: "/admin", target: "https://test-api.xxx.com" }

import { devPlatformConfig } from "./dev"
import { prodPlatformConfig } from "./prod"

/**
 * 单条 H5 代理配置。
 *
 * 字段说明：
 * - `prefix`：前端请求命中的路径前缀
 * - `target`：实际转发的后端地址
 * - `rewrite`：必要时重写请求路径
 */
export type H5ProxyItem = {
  /** 匹配的请求前缀，例如 /api、/admin */
  prefix: string
  /** 代理到的后端地址，例如 https://api.example.com */
  target: string
  /** 是否修改请求头 Host 为 target（默认 true） */
  changeOrigin?: boolean
  /** 是否校验证书（默认 false；自签名证书场景需为 false） */
  secure?: boolean
  /** 路径重写 */
  rewrite?: (requestPath: string) => string
}

/** 兼容读取外部注入的环境变量。 */
const stringifyEnv = (value: unknown) => String(value ?? "")

/**
 * 代理目标环境判断规则：
 * - 显式 `USE_PROD_API=true` 时，H5 代理转发到生产地址
 * - `APP_ENV/TARO_APP_ENV=production` 时，也视为生产代理
 * - 其余情况走开发配置
 */
const currentAppEnv = stringifyEnv(process.env.APP_ENV || process.env.TARO_APP_ENV)
/** 是否强制让 H5 代理转发到生产后端。 */
const isProdApi = process.env.USE_PROD_API === "true" || currentAppEnv === "production"
/** 根据当前环境选择一套平台源配置。 */
const selectedPlatformConfig = isProdApi ? prodPlatformConfig : devPlatformConfig

/**
 * 创建单条代理配置。
 *
 * 约束：
 * - 只有当前缀和目标地址都存在时才生成
 * - 资源代理（图片/字体）未配置时会自动跳过
 */
const createProxyItem = (prefix: string, target: string, rewrite?: (requestPath: string) => string): H5ProxyItem | null => {
  if (!prefix || !target) return null

  return {
    prefix,
    target,
    changeOrigin: true,
    secure: false,
    ...(rewrite ? { rewrite } : {})
  }
}

/** 当前生效的 H5 平台配置。 */
const h5Config = selectedPlatformConfig.h5

/**
 * H5 开发代理列表。
 *
 * 数据来源：
 * - 全部基于 `dev.ts / prod.ts` 导出的平台配置生成
 * - 这样可以确保 H5 代理目标与平台真实地址始终同源
 */
export const h5ProxyList: H5ProxyItem[] = [
  /** 接口代理：例如 `/api/user` -> 真实后端地址。 */
  createProxyItem(h5Config.BASE_URL_PROXY, h5Config.BASE_URL, requestPath => requestPath),
  /** 静态资源代理：只有配置了资源代理前缀才会生成。 */
  createProxyItem(h5Config.RESOURCE_URL_PROXY, h5Config.RESOURCE_URL),
  /** 字体资源代理：只有配置了字体代理前缀才会生成。 */
  createProxyItem(h5Config.FONTS_URL_PROXY, h5Config.FONTS_URL)
].filter((item): item is H5ProxyItem => Boolean(item))
