/** @type {import('stylelint').Config} */
export default {
  extends: ["stylelint-config-standard", "stylelint-config-standard-scss"],
  customSyntax: "postcss-scss",
  rules: {
    // 小程序/Taro 常用单位：rpx
    "unit-no-unknown": [true, { ignoreUnits: ["rpx"] }]
  }
}
