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
    API_BASE_URL: '"/api"',
    ENABLE_COOKIE: '"false"'
  },
  mini: {},
  h5: {
    esbuild: {
      minify: {
        enable: false
      }
    }
  }
} satisfies UserConfigExport<"vite">
