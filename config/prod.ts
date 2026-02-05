/*
 * @Author: bbibinbings
 * @Date: 2025-12-16 09:48:07
 * @LastEditors: bbibinbings
 * @LastEditTime: 2025-12-16 10:42:32
 * @FilePath: /taro-app/config/prod.ts
 * @Description:
 */
import type { UserConfigExport } from "@tarojs/cli"

export default {
  env: {
    NODE_ENV: '"production"',
    API_BASE_URL: '"https://api.example.com"',
    ENABLE_COOKIE: '"false"'
  },
  mini: {},
  h5: {
    legacy: true,
    esbuild: {
      minify: {
        enable: true,
        config: {
          target: "es5"
        }
      }
    }
  }
} satisfies UserConfigExport<"vite">
