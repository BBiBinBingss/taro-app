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

````text
src/pages/
  index/
    index.tsx
  subpackages/
    # taro-app

    基于 **Taro 4 + React + Vite** 的多端应用脚手架（小程序 / H5 / RN 等）。

    **已集成**：路由自动生成（含分包）、交互式页面/组件生成、Redux（thunk + 开发 logger）、请求封装（axios + Taro.request）、别名配置、微信小程序一键打包上传脚本。

    ---

    ## 环境要求

    - Node.js（建议使用团队统一版本；如无约定可先用 Node 18+）
    - 包管理器：本项目默认使用 `pnpm`
    - （可选）微信开发者工具：用于 `pnpm deploy:weapp` 上传/预览

    ---

    ## 快速开始

    安装依赖：

    ```zsh
    pnpm i
    ```

    开发（微信小程序）：

    ```zsh
    pnpm dev:weapp
    ```

    开发（H5）：

    ```zsh
    pnpm dev:h5
    ```

    构建（微信小程序）：

    ```zsh
    pnpm build:weapp
    ```

    ---

    ## 常用脚本

    | 命令 | 说明 |
    | --- | --- |
    | `pnpm gen` | 交互式生成：页面 / 组件 / 自动路由 |
    | `pnpm routes:gen` | 仅生成/刷新路由文件 `src/routes.generated.ts` |
    | `pnpm dev:weapp` | 小程序开发（watch） |
    | `pnpm build:weapp` | 小程序构建 |
    | `pnpm dev:h5` | H5 开发（watch） |
    | `pnpm build:h5` | H5 构建 |
    | `pnpm deploy:weapp` | 小程序一键打包 + 上传 + 生成体验版二维码 |

    其他端构建/开发：`build:alipay`、`build:swan`、`build:tt`、`build:qq`、`build:jd`、`build:rn`、`build:harmony-hybrid`（对应也有 `dev:*` watch 命令）。

    ---

    ## 目录结构

    ```text
    src/
      app.tsx                 应用入口（Provider 注入 store）
      app.config.ts           应用配置（引入 routes.generated.ts）
      routes.generated.ts     自动生成路由（勿手改）
      pages/                  页面目录（脚本扫描生成 routes）
        index/
          index.tsx
          index.config.ts
          index.scss
      components/             通用组件
      api/                    接口封装（示例：demo.ts）
      store/                  Redux store 与 reducers
      utils/
        request.ts            axios 实例与拦截器（配合 @tarojs/plugin-http）
        index.ts              Taro.request/uploadFile/downloadFile 封装
      styles/
        base.scss             全局样式（在 `config/index.ts` 的 sass.resource 注入）
    scripts/
      gen.ts                  页面/组件生成 + 路由自动生成
      mp-deploy.ts            微信小程序打包上传脚本
    config/                   Taro 构建配置（Vite runner）
    ```

    ---

    ## 路由自动生成（pages / subPackages）

    路由由 `scripts/gen.ts` 扫描 `src/pages` 生成到 `src/routes.generated.ts`，并由 `src/app.config.ts` 注入：

    ```ts
    import routes from "./routes.generated"

    export default defineAppConfig({
      ...routes,
      window: {
        // ...
      }
    })
    ```

    ### 识别规则

    - **页面目录**：任意目录内包含 `index.tsx`，该目录即视为一个页面
      - 例：`src/pages/index/index.tsx` → 路由：`pages/index/index`
    - **跳过目录**：任何名为 `components` 的目录会被跳过（不参与路由扫描）

    ### 分包规则

    分包支持以下目录：

    - `src/pages/subpackages/<pkg>/**`
    - `src/pages/subPackages/<pkg>/**`
    - （兼容）`src/pages/packageX/**`

    生成时会映射为：

    - `subPackages[].root`：`pages/subpackages/<pkg>`（或对应 root）
    - `subPackages[].pages`：去掉 root 后的相对页面路径（如 `home/index`）

    ---

    ## 生成器（页面 / 组件 / 路由）

    运行：

    ```zsh
    pnpm gen
    ```

    - 生成页面：按提示选择 **主包** 或 **分包**，再输入页面目录（如 `order/detail`）
      - 会创建：`index.tsx` / `index.scss` / `index.config.ts`
      - 会自动刷新：`src/routes.generated.ts`
    - 生成组件：实际调用 `taro gen --component <Name>`
    - 自动生成路由：等同于 `pnpm routes:gen`

    ---

    ## 状态管理（Redux）

    `src/app.tsx` 使用 `react-redux` 的 `Provider` 注入 `store`。

    - `src/store/index.ts`：创建 store（thunk + 开发环境 logger + DevTools compose）
    - `src/store/reducers/index.ts`：通过 `import.meta.glob` 自动聚合 `reducers/` 下的 reducer（新增文件无需手动注册）
    - 示例页面：`src/pages/index/index.tsx`

    ---

    ## 请求封装

    项目同时提供两套请求封装，按端能力选择：

    - `src/utils/request.ts`：基于 `axios`（配合 `@tarojs/plugin-http`）
    - `src/utils/index.ts`：基于 `Taro.request` / `uploadFile` / `downloadFile`

    注意：`src/utils/request.ts` 的请求拦截器读取了 `localStorage`，更偏 H5 语义；如用于小程序端，建议按团队规范改为 `Taro.getStorageSync`/`Taro.setStorageSync`。

    ---

    ## 小程序一键打包上传（微信开发者工具 CLI）

    命令：

    ```zsh
    pnpm deploy:weapp
    ```

    脚本行为（见 `scripts/mp-deploy.ts`）：

    - 交互输入（或默认值）：`appid`、版本号 `version`、版本说明 `desc`
    - 自动执行：`pnpm build:weapp`
    - 调用微信开发者工具 CLI：`upload` 上传、`preview` 生成体验版二维码（终端输出）
    - 会更新 `project.config.json` 中的 `appid` 与 `version`，并强制开启 `es6/enhance/minified`

    ### 配置 `appid`（可选）

    脚本会尝试读取项目根目录的 `.env.production`：

    ```ini
    TARO_APP_ID=你的appid
    ```

    如果未配置，会在命令行提示输入。

    ### CLI 路径

    macOS 默认使用：`/Applications/wechatwebdevtools.app/Contents/MacOS/cli`；若不存在会尝试使用环境变量中的 `cli`。

    ---

    ## 工程化配置（摘要）

    - 构建：`config/index.ts` 使用 `defineConfig<"vite">`，编译器为 Vite
    - 插件：`@tarojs/plugin-generator`、`@tarojs/plugin-http`、`taro-plugin-compiler-optimization`、`tarojs-plugin-generator`
    - 别名：`@`、`@api`、`@utils`（见 `config/index.ts` 与 `tsconfig.json`）
    - 全局样式：`src/styles/base.scss`

    ---

    ## 代码规范（当前仓库状态）

    - ESLint：已配置（见 `.eslintrc.cjs`）
    - Prettier：已配置（见 `.prettierrc`）
    - Stylelint：已配置（见 `stylelint.config.mjs`）
    - Husky / Commitlint：依赖与配置已安装（`husky`、`commitlint.config.mjs`），但当前 `.husky/` 目录仅包含 husky 内置的 `_/`，尚未放置项目级 hook（如 `pre-commit`、`commit-msg`）。如需启用，请按团队约定补充 hook 文件。
````
