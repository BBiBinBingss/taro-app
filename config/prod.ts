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
    // 接口域名（会注入到运行时代码的 process.env.API_BASE_URL）
    API_BASE_URL: '"https://api.example.com"',
    // 如有需要启用 cookie 能力：改为 "true"
    ENABLE_COOKIE: '"false"'
  },
  mini: {},
  h5: {
    // 确保产物为 es5
    legacy: true
    /**
     * WebpackChain 插件配置
     * @docs https://github.com/neutrinojs/webpack-chain
     */
    // webpackChain (chain) {
    //   /**
    //    * 如果 h5 端编译后体积过大，可以使用 webpack-bundle-analyzer 插件对打包体积进行分析。
    //    * @docs https://github.com/webpack-contrib/webpack-bundle-analyzer
    //    */
    //   chain.plugin('analyzer')
    //     .use(require('webpack-bundle-analyzer').BundleAnalyzerPlugin, [])
    //   /**
    //    * 如果 h5 端首屏加载时间过长，可以使用 prerender-spa-plugin 插件预加载首页。
    //    * @docs https://github.com/chrisvfritz/prerender-spa-plugin
    //    */
    //   const path = require('path')
    //   const Prerender = require('prerender-spa-plugin')
    //   const staticDir = path.join(__dirname, '..', 'dist')
    //   chain
    //     .plugin('prerender')
    //     .use(new Prerender({
    //       staticDir,
    //       routes: [ '/pages/index/index' ],
    //       postProcess: (context) => ({ ...context, outputPath: path.join(staticDir, 'index.html') })
    //     }))
    // }
  }
} satisfies UserConfigExport<"vite">
