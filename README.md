# Taro 项目插件与配置详解

本项目基于 Taro 4 + React + Vite，结合多种插件与工程化配置，支持多端开发（小程序、H5、RN）。

如果你想要一个“开箱即用”的开发体验：页面/组件一键生成、路由自动维护、分包目录清晰，这份文档就是为此准备的。

---

## 插件总览

| 插件名                            | 主要作用                         | 典型用法/说明                                               |
| --------------------------------- | -------------------------------- | ----------------------------------------------------------- |
| @tarojs/plugin-generator          | 代码生成器，快速生成页面/组件    | `taro gen --page pages/demo`、`taro gen --component Button` |
| @tarojs/plugin-http               | axios/http 支持，统一请求        | 直接在项目中用 axios 能力，无需额外配置                     |
| taro-plugin-compiler-optimization | 编译性能优化                     | 缓存 scss、加速构建                                         |
| tarojs-plugin-generator           | 代码生成器（同上，支持更多定制） | 支持 sass/cssModules 等参数                                 |

---

## 1. @tarojs/plugin-generator

- **功能**：通过命令行一键生成页面、组件、模板代码，极大提升开发效率。
- **常用命令**：

  - 生成页面：

    ```sh
    taro gen --page pages/demo
    ```

  - 生成组件：

    ```sh
    taro gen --component Button
    ```

- **高级用法**：可结合 `tarojs-plugin-generator` 配置生成风格（如 sass、cssModules）。
- **文档**：[官方说明](https://taro-docs.jd.com/docs/next/config#defineconfig-辅助函数)

---

## 2. @tarojs/plugin-http

- **功能**：为 Taro 项目引入 axios/http 能力，便于统一管理 API 请求。
- **用法**：
  - 安装后自动生效，无需手动引入。
  - 推荐在 `src/utils/request.ts` 进行 axios 二次封装，统一拦截、错误处理、上传下载等。
- **进阶**：可结合 Taro 小程序云开发、H5 跨域等场景灵活配置。

---

## 3. taro-plugin-compiler-optimization

- **功能**：优化 Taro 编译性能，提升开发和构建速度。
- **配置示例**：

  ```js
  ;[
    "taro-plugin-compiler-optimization",
    {
      closeScssCache: false // 默认开启 scss 缓存，加速样式编译
    }
  ]
  ```

- **适用场景**：大型项目、样式文件较多时尤为明显。

---

## 4. tarojs-plugin-generator

- **功能**：同 @tarojs/plugin-generator，支持更多定制参数。
- **配置示例**：

  ```js
  ;[
    "tarojs-plugin-generator",
    {
      css: "sass", // 生成模板时使用 sass
      cssModules: "page" // 页面级别使用 css modules
    }
  ]
  ```

- **进阶用法**：可自定义生成模板风格、目录结构等。

---

## 其他工程化配置亮点

- **路径别名**：
  - `@` 指向 `src` 目录，`@api` 指向 `src/api`，`@utils` 指向 `src/utils`，便于模块引用。
- **多端适配**：
  - `mini`、`h5`、`rn` 分别配置小程序、H5、React Native 端特性。
- **样式支持**：
  - 全局引入 `src/styles/base.scss`，支持 sass 预处理。
- **esbuild 优化**：
  - 生产环境自动压缩，目标产物为 ES5 兼容。
- **PostCSS 配置**：
  - 自动前缀、css modules 支持，适配不同端样式需求。

---

## 推荐开发流程

1. 使用 `taro gen` 快速生成页面/组件骨架。
2. 在 `src/utils/request.ts` 统一封装 axios，结合 @tarojs/plugin-http。
3. 按需调整 config/index.ts 插件与多端配置。
4. 利用路径别名、全局样式等提升开发效率。

---

## 自动路由生成（pages / subPackages）

本项目路由由脚本自动扫描 `src/pages` 生成，并在 `src/app.config.ts` 中引用（你只管建页面，路由交给脚本）。

- 路由输出文件：`src/routes.generated.ts`（自动生成，请勿手改）
- 路由入口配置：`src/app.config.ts`（`import routes from "./routes.generated"` 并 `...routes`）

### 生成规则

- 识别规则：任何包含 `index.tsx` 的目录会被当作“页面目录”
  - 例如：`src/pages/index/index.tsx` → 路由：`pages/index/index`
- 跳过规则：任何名为 `components` 的目录都会被跳过（不参与路由扫描）
- 生成内容：仅生成 `pages` 与 `subPackages`（不会覆盖你在 `app.config.ts` 中手写的 `window/tabBar/permission` 等配置）

### 分包目录规范

分包按 `src/pages/subpackages/*`（兼容 `subPackages`）下的一级目录划分：

```text
src/pages/
  index/
    index.tsx
  subpackages/
    mall/
      home/
        index.tsx
      detail/
        index.tsx
```

对应生成：

- `subPackages[].root`：`pages/subpackages/mall`
- `subPackages[].pages`：`["home/index", "detail/index"]`

---

## 生成脚本命令

### 1) 一键生成/刷新路由

```zsh
pnpm routes:gen
```

### 2) 交互式生成（页面 / 组件 / 路由）

```zsh
pnpm gen
```

- 生成页面：输入页面路径（相对 `src`），建议从 `pages/` 开始
  - 主包页面示例：`pages/user/profile`
  - 分包页面示例：`pages/subpackages/mall/home`
- 生成组件：调用 Taro 的组件生成能力（`taro gen --component`）
- 自动生成路由：生成/刷新 `src/routes.generated.ts`

---

## TabBar 图标（资源与配置）

本项目内置了一套 TabBar 图标目录（占位图标，可直接替换为你的真实图标），建议统一放在：

- 图标目录：`src/assets/tabbar/`
- 命名建议：`xxx.png` + `xxx-active.png`

### 图标替换

脚手架里提供的是“透明占位 PNG”，你只需要用同名文件替换即可（保持 `.png` 后缀与尺寸一致更省心）。

### TabBar 配置示例

当你的项目存在对应页面路由后（例如 `pages/index/index`、`pages/mine/index`），可以在 `src/app.config.ts` 里加上 `tabBar`：

```ts
import routes from "./routes.generated"

export default defineAppConfig({
  ...routes,
  tabBar: {
    list: [
      {
        pagePath: "pages/index/index",
        text: "首页",
        iconPath: "assets/tabbar/home.png",
        selectedIconPath: "assets/tabbar/home-active.png"
      },
      {
        pagePath: "pages/mine/index",
        text: "我的",
        iconPath: "assets/tabbar/mine.png",
        selectedIconPath: "assets/tabbar/mine-active.png"
      }
    ]
  },
  window: {
    backgroundTextStyle: "light",
    navigationBarBackgroundColor: "#fff",
    navigationBarTitleText: "Taro App",
    navigationBarTextStyle: "black"
  }
})
```

注意：示例里的 `pagePath` 必须真实存在于 `routes.generated.ts` 生成的路由列表中。

---

## 参考资料

- [Taro 官方文档](https://taro-docs.jd.com/)
- [Taro 插件市场](https://taro-ext.jd.com/)
- [Vite 官方文档](https://vitejs.dev/)

如需更多插件用法或工程化建议，欢迎查阅官方文档或留言交流。
