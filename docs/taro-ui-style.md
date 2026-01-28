# taro-ui 样式自动化与静音方案

本项目已实现 taro-ui 样式自动预编译与构建静音，具体方案如下：

- 通过 `pnpm run gen:taro-ui-css` 预编译 taro-ui SCSS，升级 taro-ui 后需重新执行。
- 入口 `src/app.tsx` 直接引入 `./styles/taro-ui.css`，无需在 `app.scss` 再 import。
- 构建脚本已内联静音参数，最大程度减少 Sass 警告。

如需升级 taro-ui 或遇到样式问题，请优先参考本说明。

详细用法见 `README-taro-ui.md`。
