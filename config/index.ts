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

process.env.SASS_QUIET_DEPS = process.env.SASS_QUIET_DEPS || "true"
process.env.SASS_SILENCE_DEPRECATIONS = process.env.SASS_SILENCE_DEPRECATIONS || "import,global-builtin,legacy-js-api"

export default defineConfig<"vite">(async (merge, { command, mode }) => {
  void command

  const h5Proxy = h5ProxyList.reduce<Record<string, any>>((acc, item) => {
    acc[item.prefix] = {
      target: item.target,
      changeOrigin: item.changeOrigin ?? true,
      secure: item.secure ?? false
    }
    return acc
  }, {})

  // 基础配置对象，适用于所有环境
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
    // 插件列表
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
      ENABLE_COOKIE: process.env.ENABLE_COOKIE || JSON.stringify(false)
    },
    copy: {
      patterns: [],
      options: {}
    },
    framework: "react",
    compiler: {
      type: "vite",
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
      "@": path.resolve(__dirname, "../src"),
      "@api": path.resolve(__dirname, "../src/api"),
      "@utils": path.resolve(__dirname, "../src/utils")
    },
    vite: {
      css: {
        preprocessorOptions: {
          scss: {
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
      resource: ["src/styles/base.scss"],
      projectDirectory: path.resolve(__dirname, "..")
    },
    mini: {
      experimental: {
        useXsForTemplate: false
      },
      ...(process.env.TARO_MINI_BASE_LEVEL
        ? {
            baseLevel: Number(process.env.TARO_MINI_BASE_LEVEL)
          }
        : {}),
      optimizeMainPackage: {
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
      devServer: {
        port: 8080,
        proxy: h5Proxy
      },
      router: {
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
      appName: "taroDemo",
      postcss: {
        cssModules: {
          enable: false
        }
      }
    }
  }

  process.env.BROWSERSLIST_ENV = process.env.NODE_ENV

  if (process.env.NODE_ENV === "development") {
    return merge({}, baseConfig, devConfig)
  }
  return merge({}, baseConfig, prodConfig)
})
