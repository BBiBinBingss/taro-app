/*
 * @Author: bbibinbings
 * @Date: 2025-12-12 16:40:33
 * @LastEditors: bbibinbings
 * @LastEditTime: 2025-12-16 10:34:06
 * @FilePath: /taro-app/babel.config.js
 * @Description:
 */
// babel-preset-taro 更多选项和默认值：
// https://docs.taro.zone/docs/next/babel-config
module.exports = {
  presets: [
    [
      "taro",
      {
        framework: "react",
        ts: true,
        compiler: "vite",
        useBuiltIns: process.env.TARO_ENV === "h5" ? "usage" : false
      }
    ]
    // [
    //   "@babel/preset-env",
    //   {
    //     targets: {
    //       browsers: ["last 2 versions", "Android >= 4.4", "iOS >= 9"]
    //     },
    //     useBuiltIns: "usage",
    //     corejs: 3
    //   }
    // ]
  ],
  plugins: [
    [
      "module-resolver",
      {
        root: ["./src"],
        alias: {
          "@": "./src",
          "@api": "./src/api",
          "@utils": "./src/utils"
        }
      }
    ]
  ]
}
