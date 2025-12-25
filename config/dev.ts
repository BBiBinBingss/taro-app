/*
 * @Author: bbibinbings
 * @Date: 2025-12-16 09:48:07
 * @LastEditors: bbibinbings
 * @LastEditTime: 2025-12-16 10:42:18
 * @FilePath: /taro-app/config/dev.ts
 * @Description:
 */
import type { UserConfigExport } from "@tarojs/cli"

export default {
  env: {
    NODE_ENV: '"development"',
    // 接口域名（会注入到运行时代码的 process.env.API_BASE_URL）
    // H5 开发建议用 /api 走 devServer.proxy，避免跨域
    API_BASE_URL: '"/api"',
    // 如有需要启用 cookie 能力：改为 "true"
    ENABLE_COOKIE: '"false"'
  },
  mini: {},
  h5: {}
} satisfies UserConfigExport<"vite">
