/*
 * @Author: bbibinbings
 * @Date: 2025-12-16 09:34:46
 * @LastEditors: bbibinbings
 * @LastEditTime: 2025-12-25 11:33:03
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

// 参考文档：https://taro-docs.jd.com/docs/next/config#defineconfig-辅助函数
// 导出默认配置，使用 defineConfig 包裹，支持类型推断和智能提示
export default defineConfig<"vite">(async (merge, { command, mode }) => {
  // 打印当前模式（开发/生产）
  console.log(mode, "模式")

  // 避免未使用变量告警（部分 IDE/TS 规则会提示）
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
    projectName: "taro-app", // 项目名称
    date: "2025-12-12", // 项目创建日期
    designWidth: 750, // 设计稿宽度，影响 px 转换
    deviceRatio: {
      // 不同设备宽度对应的比例
      640: 2.34 / 2,
      750: 1,
      375: 2,
      828: 1.81 / 2
    },
    sourceRoot: "src", // 源码目录
    outputRoot: "dist", // 编译输出目录
    // 插件列表
    plugins: [
      "@tarojs/plugin-generator",
      "@tarojs/plugin-http",
      [
        "taro-plugin-compiler-optimization",
        {
          closeScssCache: false // 默认开启cache-loader缓存scss策略,若想关闭该策略改为true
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
    // 全局常量定义（会在编译时做替换）
    // 说明：Taro runtime 内部会直接引用 ENABLE_COOKIE；未注入会导致小程序端运行时报 ReferenceError。
    // 如需启用 cookie 能力（处理 set-cookie / document.cookie），可改为 true。
    defineConstants: {
      ENABLE_COOKIE: process.env.ENABLE_COOKIE || JSON.stringify(false)
    },
    copy: {
      patterns: [], // 需要拷贝的文件模式
      options: {} // 拷贝配置项
    },
    framework: "react", // 使用的前端框架
    compiler: "vite", // 编译工具
    alias: {
      // 路径别名配置
      "@": path.resolve(__dirname, "../src"),
      "@api": path.resolve(__dirname, "../src/api"),
      "@utils": path.resolve(__dirname, "../src/utils") // 工具函数目录别名
    },

    esbuild: {
      // esbuild 配置：开发环境不压缩，生产环境压缩
      minify: {
        enable: process.env.NODE_ENV === "production", // 仅生产环境启用压缩
        config: {
          target: "es5" // 确保产物为 ES5 兼容
        }
      }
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
    // Taroify 按需加载插件配置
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
    ],
    // sass
    sass: {
      resource: ["src/styles/base.scss"],
      projectDirectory: path.resolve(__dirname, ".."),
      quietDeps: true,
      silenceDeprecations: ["import"]
    },
    // 小程序端专属配置
    mini: {
      // 说明：Taro 文档建议在追求极致性能时，禁用模板中使用 XS（会提升运行性能，但可能增加包体积）
      // https://docs.taro.zone/docs/optimized
      experimental: {
        useXsForTemplate: false
      },
      // 说明：降低 baseLevel 可提升更新性能，但会带来 flex 跨自定义组件失效等问题。
      // 建议仅在明确遇到更新卡顿时，通过环境变量启用：TARO_MINI_BASE_LEVEL=8（或 4/16 等）
      ...(process.env.TARO_MINI_BASE_LEVEL
        ? {
            baseLevel: Number(process.env.TARO_MINI_BASE_LEVEL)
          }
        : {}),
      optimizeMainPackage: {
        enable: true, // 启用小程序包优化
        exclude: [path.resolve(__dirname, "../src/utils/moduleName.js"), module => module.resource?.indexOf("moduleName") >= 0]
      },
      postcss: {
        pxtransform: {
          enable: true, // 启用 px 单位转换
          config: {}
        },
        cssModules: {
          enable: false, // 默认为 false，如需使用 css modules 功能，则设为 true
          config: {
            namingPattern: "module", // 转换模式，取值为 global/module
            generateScopedName: "[name]__[local]___[hash:base64:5]" // 生成的类名格式
          }
        }
      }
    },
    // H5 端专属配置
    h5: {
      publicPath: "./", // 公共路径
      staticDirectory: "static", // 静态资源目录
      devServer: {
        port: 8080,
        // H5 开发跨域：本地用 /api 代理到测试域名
        proxy: h5Proxy
      },
      router: {
        mode: "hash" // 或者是 'browser'
      },
      miniCssExtractPluginOption: {
        ignoreOrder: true, // 忽略 CSS 顺序警告
        filename: "css/[name].[hash].css", // 输出的 CSS 文件名
        chunkFilename: "css/[name].[chunkhash].css" // 分包 CSS 文件名
      },
      esnextModules: ["@taroify"], // Taroify 采用 rem 单位，需要对样式单位进行转换适配
      postcss: {
        autoprefixer: {
          enable: true, // 启用自动添加前缀
          config: {}
        },
        cssModules: {
          enable: false, // 默认为 false，如需使用 css modules 功能，则设为 true
          config: {
            namingPattern: "module", // 转换模式，取值为 global/module
            generateScopedName: "[name]__[local]___[hash:base64:5]" // 生成的类名格式
          }
        }
      }
    },
    // React Native 端专属配置
    rn: {
      appName: "taroDemo", // 应用名称
      postcss: {
        cssModules: {
          enable: false // 默认为 false，如需使用 css modules 功能，则设为 true
        }
      }
    }
  }

  // 设置 browserslist 环境变量，影响兼容性配置
  process.env.BROWSERSLIST_ENV = process.env.NODE_ENV

  if (process.env.NODE_ENV === "development") {
    // 本地开发构建配置（不混淆压缩）
    return merge({}, baseConfig, devConfig)
  }
  // 生产构建配置（默认开启压缩混淆等）
  return merge({}, baseConfig, prodConfig)
})
