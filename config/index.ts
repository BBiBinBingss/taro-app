/*
 * @Author: bbibinbings
 * @Date: 2025-12-16 09:34:46
 * @LastEditors: bbibinbings
 * @LastEditTime: 2026-02-05 09:48:56
 * @FilePath: /taro-app/config/index.ts
 * @Description:
 */
// 引入 Taro CLI 的配置定义方法和类型
import { defineConfig, type UserConfigExport } from "@tarojs/cli"
// 引入 Node.js 的 path 模块，用于路径处理
import path from "path"
// 引入开发环境配置
import devConfig from "./dev"
// 引入生产环境配置
import prodConfig from "./prod"
// 跨域配置项
import { h5ProxyList } from "./proxy"
// Taroify 按需加载的 Vite 插件
import { createStyleImportPlugin } from "vite-plugin-style-import"

/** 统一静音 Sass 三方依赖告警，减少开发噪音。 */
process.env.SASS_QUIET_DEPS = process.env.SASS_QUIET_DEPS || "true"
process.env.SASS_SILENCE_DEPRECATIONS = process.env.SASS_SILENCE_DEPRECATIONS || "import,global-builtin,legacy-js-api"

export default defineConfig<"vite">(async (merge, { command }) => {
  /** 当前是否处于开发构建流程。 */
  const isDev = process.env.NODE_ENV === "development"

  /**
   * 将代理列表转换为 Vite `server.proxy` 所需结构。
   *
   * 注意：
   * - 这里只给 H5 开发环境使用
   * - 小程序端不会消费这里的代理配置
   */
  const h5Proxy = h5ProxyList.reduce<Record<string, any>>((acc, item) => {
    acc[item.prefix] = {
      /** 代理转发目标地址。 */
      target: item.target,
      /** 是否伪装请求源为目标域名。 */
      changeOrigin: item.changeOrigin ?? true,
      /** 是否忽略 HTTPS 证书校验。 */
      secure: item.secure ?? false,
      /** 可选的路径重写逻辑。 */
      ...(item.rewrite ? { rewrite: item.rewrite } : {})
    }
    return acc
  }, {})

  /**
   * 基础配置对象，适用于所有环境。
   *
   * 原则：
   * - 与平台无关的公共配置统一放在这里
   * - 环境差异交给 `dev.ts / prod.ts` 合并覆盖
   */
  const baseConfig: UserConfigExport<"vite"> = {
    projectName: "taro-app",
    date: "2025-12-12",
    designWidth: 750,
    deviceRatio: {
      640: 2.34 / 2,
      750: 1,
      375: 2,
      828: 1.81 / 2
    },
    sourceRoot: "src",
    outputRoot: "dist",
    /** Taro / 业务插件列表。 */
    plugins: [
      "@tarojs/plugin-generator",
      "@tarojs/plugin-http",
      [
        "taro-plugin-compiler-optimization",
        {
          closeScssCache: false
        }
      ],
      [
        "tarojs-plugin-generator",
        {
          css: "sass",
          cssModules: "page"
        }
      ]
    ],
    defineConstants: {
      /** 是否启用 Cookie 透传；默认关闭。 */
      ENABLE_COOKIE: process.env.ENABLE_COOKIE || JSON.stringify(false)
    },
    copy: {
      patterns: [],
      options: {}
    },
    framework: "react",
    compiler: {
      type: "vite",
      /** Vite 编译期插件。 */
      vitePlugins: [
        createStyleImportPlugin({
          libs: [
            {
              libraryName: "@taroify/core",
              esModule: true,
              resolveStyle: (name: string) => `@taroify/core/${name}/index.css`
            },
            {
              libraryName: "@taroify/icons",
              esModule: true,
              resolveStyle: () => "@taroify/icons/style"
            }
          ]
        })
      ]
    },
    alias: {
      /** `@` 指向 `src` 根目录。 */
      "@": path.resolve(__dirname, "../src"),
      /** API 模块别名。 */
      "@api": path.resolve(__dirname, "../src/api"),
      /** 通用工具别名。 */
      "@utils": path.resolve(__dirname, "../src/utils")
    },
    vite: {
      css: {
        preprocessorOptions: {
          scss: {
            /** 使用 modern API，减少旧版 Sass API 告警。 */
            api: "modern",
            quietDeps: true,
            silenceDeprecations: ["import", "global-builtin"],
            logger: {
              warn(message, options) {
                if (options.deprecation) return
                console.warn(message)
              }
            }
          }
        }
      }
    },
    sass: {
      /** 所有页面默认注入的全局样式资源。 */
      resource: ["src/styles/base.scss"],
      projectDirectory: path.resolve(__dirname, "..")
    },
    mini: {
      /** 小程序端实验特性配置。 */
      experimental: {
        useXsForTemplate: false
      },
      ...(process.env.TARO_MINI_BASE_LEVEL
        ? {
            baseLevel: Number(process.env.TARO_MINI_BASE_LEVEL)
          }
        : {}),
      optimizeMainPackage: {
        /** 开启主包优化，减少首包压力。 */
        enable: true,
        exclude: [path.resolve(__dirname, "../src/utils/moduleName.js"), module => module.resource?.indexOf("moduleName") >= 0]
      },
      postcss: {
        pxtransform: {
          enable: true,
          config: {}
        },
        cssModules: {
          enable: false,
          config: {
            namingPattern: "module",
            generateScopedName: "[name]__[local]___[hash:base64:5]"
          }
        }
      }
    },
    h5: {
      publicPath: "./",
      staticDirectory: "static",
      /** 仅 H5 开发模式下注入代理，小程序端不走这里。 */
      ...(isDev && command === "build"
        ? {
            devServer: {
              port: 8080,
              ...(Object.keys(h5Proxy).length > 0 ? { proxy: h5Proxy } : {})
            }
          }
        : {}),
      router: {
        /** H5 路由使用 hash 模式，避免服务端回退配置依赖。 */
        mode: "hash"
      },
      miniCssExtractPluginOption: {
        ignoreOrder: true,
        filename: "css/[name].[hash].css",
        chunkFilename: "css/[name].[chunkhash].css"
      },
      esnextModules: ["@taroify"],
      postcss: {
        autoprefixer: {
          /** 自动补齐浏览器前缀。 */
          enable: true,
          config: {}
        },
        cssModules: {
          enable: false,
          config: {
            namingPattern: "module",
            generateScopedName: "[name]__[local]___[hash:base64:5]"
          }
        }
      }
    },
    rn: {
      /** React Native 端应用名。 */
      appName: "taroDemo",
      postcss: {
        cssModules: {
          enable: false
        }
      }
    }
  }

  /** 让 browserslist 跟随当前构建环境。 */
  process.env.BROWSERSLIST_ENV = process.env.NODE_ENV

  /** 开发环境合并开发配置，其余情况合并生产配置。 */
  if (process.env.NODE_ENV === "development") {
    return merge({}, baseConfig, devConfig)
  }
  return merge({}, baseConfig, prodConfig)
})
