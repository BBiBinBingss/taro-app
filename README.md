# Taro 项目插件与配置详解

本项目基于 Taro 4 + React + Vite，结合多种插件与工程化配置，支持多端开发（小程序、H5、RN）。

如果你想要一个“开箱即用”的开发体验：页面/组件一键生成、路由自动维护、分包目录清晰，这份文档就是为此准备的。

---

## 快速开始（推荐）

### 环境要求

- Node.js：建议 Node 18+（团队如有统一版本，以团队为准）
- 包管理器：本项目默认使用 `pnpm`
- 微信小程序开发：安装微信开发者工具

### 安装依赖

```zsh
pnpm i
```

### 本地开发

- 微信小程序：

```zsh
pnpm dev:weapp
```

- H5：

```zsh

```

### 构建产物

- 全局接入 `taro-ui`（样式入口已优化，详见下方 taro-ui 样式自动化说明）。

pnpm build:weapp

````

- H5：

```zsh
pnpm build:h5
````

### 输出目录与导入方式

- 构建输出目录：`dist/`（见 `config/index.ts` 的 `outputRoot`）
- 微信开发者工具导入：推荐导入项目根目录（包含 `project.config.json`），工具会自动指向 `miniprogramRoot: ./dist`

## 插件总览

| 插件名                            | 主要作用                         | 典型用法/说明                                               |
| --------------------------------- | -------------------------------- | ----------------------------------------------------------- |
| @tarojs/plugin-generator          | 代码生成器，快速生成页面/组件    | `taro gen --page pages/demo`、`taro gen --component Button` |
| @tarojs/plugin-http               | axios/http 支持，统一请求        | 直接在项目中用 axios 能力，无需额外配置                     |
| taro-plugin-compiler-optimization | 编译性能优化                     | 缓存 scss、加速构建                                         |
| tarojs-plugin-generator           | 代码生成器（同上，支持更多定制） | 支持 sass/cssModules 等参数                                 |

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
- **内置组件**：
  - `src/components/Navbar`：对齐 Taro UI `NavBar` 的常用 props/插槽/事件（`title/leftText/rightText/leftArrow/fixed/placeholder/safeAreaInsetTop` 等）。
- **UI 组件库**：
  - 全局接入 `taro-ui`（样式入口：`src/app.scss`）。
- **esbuild 优化**：
  - 生产环境自动压缩，目标产物为 ES5 兼容。
- **PostCSS 配置**：
  - 自动前缀、css modules 支持，适配不同端样式需求。

---

## 组件：Navbar

基础用法：

```tsx
import Taro from "@tarojs/taro"
import { Navbar } from "@/components"
;<Navbar title="标题" leftText="返回" leftArrow onClickLeft={() => Taro.navigateBack()} />
```

使用插槽（React 通过 props 传入节点）：

```tsx
import { Text } from "@tarojs/components"
import { Navbar } from "@/components"
;<Navbar titleSlot={<Text>自定义标题</Text>} right={<Text>按钮</Text>} onClickRight={() => {}} />
```

## 推荐开发流程

1. 使用 `pnpm gen` 交互式生成页面/组件骨架，并自动维护路由。
2. 在 `src/utils/request.ts` 统一封装 axios，结合 `@tarojs/plugin-http`。
3. 按需调整 `config/index.ts`（构建配置）与 `config/proxy.ts`（H5 代理）。
4. 利用路径别名、全局样式等提升开发效率。

## 使用说明（项目约定）

### 代码生成（页面 / 组件 / 路由）

- 交互式生成（推荐）：

```zsh
pnpm gen
```

- 仅生成/刷新路由文件（适合 CI 或手动刷新）：

```zsh
pnpm routes:gen
```

生成结果：

- 路由表：`src/routes.generated.ts`（自动生成，请勿手改）
- 路由鉴权元数据：`src/routes.meta.generated.ts`（自动生成，请勿手改）

> 路由会被 `src/app.config.ts` 引入并合并到 Taro 的 `pages/subPackages` 配置中。

### 分包目录规范

分包按 `src/pages/subpackages/<pkg>/...`（兼容 `subPackages`）下的一级目录划分：

```text
src/pages/
  index/
    index.tsx
    index.config.ts
  subpackages/
    login/
      login/
        index.tsx
        index.config.ts
```

---

## 常用脚本

| 命令                | 说明                                                                  |
| ------------------- | --------------------------------------------------------------------- |
| `pnpm gen`          | 交互式生成：页面 / 组件 / 自动路由                                    |
| `pnpm routes:gen`   | 生成/刷新 `src/routes.generated.ts` 与 `src/routes.meta.generated.ts` |
| `pnpm dev:weapp`    | 小程序开发（watch）                                                   |
| `pnpm build:weapp`  | 小程序构建                                                            |
| `pnpm dev:h5`       | H5 开发（watch）                                                      |
| `pnpm build:h5`     | H5 构建                                                               |
| `pnpm deploy:weapp` | 小程序一键打包 + 上传 + 生成体验版二维码                              |

补充：仓库还内置其它平台脚本（如 `pnpm dev:alipay` / `pnpm build:alipay`、`pnpm dev:rn` / `pnpm build:rn` 等），详见 `package.json` 的 `scripts`。

---

## 目录结构

```text
src/
  app.tsx                    应用入口（Provider 注入 store + initRouterGuard）
  app.config.ts              应用配置（引入 routes.generated.ts）
  routes.generated.ts        自动生成路由（pages/subPackages，勿手改）
  routes.meta.generated.ts   自动生成路由鉴权元数据（whiteList/protectedList，勿手改）
  pages/                     页面目录（脚本扫描生成 routes）
  router/
    index.ts                 路由 API + 守卫（鉴权拦截）
    config.ts                守卫配置（读取 routes.meta.generated.ts）
    types.ts                 路由类型
  store/                     Redux store 与 reducers
  utils/
    request.ts               axios 实例与拦截器（配合 @tarojs/plugin-http）
    index.ts                 Taro.request/uploadFile/downloadFile 封装
scripts/
  gen.ts                     页面/组件生成 + 路由/鉴权元数据自动生成
  mp-deploy.ts               微信小程序打包上传脚本
config/                      Taro 构建配置（Vite runner）
```

---

## 路由自动生成（pages / subPackages）

路由由 `scripts/gen.ts` 扫描 `src/pages` 生成：

- 路由表：`src/routes.generated.ts`
- 路由鉴权元数据：`src/routes.meta.generated.ts`

手动刷新：

```zsh
pnpm routes:gen
```

识别规则：任意目录内包含 `index.tsx`，该目录即视为一个页面；任何名为 `components` 的目录会被跳过。

---

## 路由鉴权（页面级 `routeMeta`）

### 1) 页面侧声明

在页面的 `index.config.ts` 顶部增加：

```ts
export const routeMeta = {
  auth: "public" as const
}

export default definePageConfig({
  navigationBarTitleText: "示例"
})
```

- `auth: "public"`：白名单页面（无需登录）
- `auth: "protected"`：需要登录页面

> 未声明 `routeMeta` 的页面不会进任何名单，最终是否需要登录由 `requireAuthByDefault` 决定。

### 2) 生成名单

运行：

```zsh
pnpm routes:gen
```

会自动生成/刷新 `src/routes.meta.generated.ts`：

- `whiteList: string[]`
- `protectedList: string[]`

### 3) 守卫判定逻辑

守卫在 `src/router/index.ts`，判定优先级：

1. `whiteList`：永远放行
2. `protectedList`：永远鉴权
3. 其它：走 `requireAuthByDefault`

默认配置在 `src/router/config.ts`：

- 自动读取 `routes.meta.generated.ts` 的 `whiteList/protectedList`
- `loginUrl` 默认指向 `pages/subpackages/login/login/index`

入口在 `src/app.tsx`：`initRouterGuard(routerGuardConfig)`。

---

## 状态管理（Redux）

`src/app.tsx` 使用 `react-redux` 的 `Provider` 注入 `store`。

- `src/store/index.ts`：创建 store（thunk + 开发环境 logger + DevTools compose）
- `src/store/reducers/index.ts`：通过 `import.meta.glob` 自动聚合 `reducers/` 下的 reducer（新增文件无需手动注册）

---

## 请求封装

项目同时提供两套请求封装，按端能力选择：

- `src/utils/request.ts`：基于 `axios`（配合 `@tarojs/plugin-http`）
- `src/utils/index.ts`：基于 `Taro.request` / `uploadFile` / `downloadFile`

### axios（`src/utils/request.ts`）说明

- **baseURL 来源**：从运行时配置 `src/config/index.ts` 的 `API_BASE_URL` 读取（实际值由 `config/dev.ts`、`config/prod.ts` 的 `env.API_BASE_URL` 注入）。
- **token 来源**：请求拦截器优先使用 `Taro.getStorageSync('token')`，在 H5 环境下会兜底读取 `localStorage`。

### H5 开发跨域（推荐）

开发 H5 时建议走代理：

- `config/dev.ts`：`env.API_BASE_URL` 设为 `"/api"`（让前端请求使用相对路径）
- `config/index.ts`：`h5.devServer.proxy` 配置 `/api -> 测试域名`（由 devServer 转发，浏览器不跨域）

代理规则在 `config/index.ts` 里用数组方式维护：`h5ProxyList`，需要多条代理就继续往数组里加。

### Cookie 能力开关（可选）

Taro runtime 内部会引用 `ENABLE_COOKIE`。

- 默认关闭：`config/dev.ts`、`config/prod.ts` 的 `env.ENABLE_COOKIE` 为 `"false"`
- 如需启用：把 `env.ENABLE_COOKIE` 改为 `"true"`

---

## 小程序一键打包上传（微信开发者工具 CLI）

命令：

```zsh
pnpm deploy:weapp
```

前置要求：

- 已安装微信开发者工具（macOS 默认路径一般为 `/Applications/wechatwebdevtools.app`）
- 如你的微信开发者工具不在默认路径：请确保命令 `cli` 可在终端直接执行（加入 `PATH`）
- 脚本会交互询问 `appid/version/desc`，并自动更新 `project.config.json` 后再上传

可选：脚本会尝试读取 `.env.production` 中的 `TARO_APP_ID` 作为默认 appid（未提供则以交互输入为准）。

脚本行为（见 `scripts/mp-deploy.ts`）：

- 交互输入（或默认值）：`appid`、版本号 `version`、版本说明 `desc`
- 自动执行：`pnpm build:weapp`
- 调用微信开发者工具 CLI：`upload` 上传、`preview` 生成体验版二维码（终端输出）

---

## 工程化配置（摘要）

- 构建：`config/index.ts` 使用 `defineConfig<"vite">`，编译器为 Vite
- 插件：`@tarojs/plugin-generator`、`@tarojs/plugin-http`、`taro-plugin-compiler-optimization`、`tarojs-plugin-generator`
- 别名：`@`、`@api`、`@utils`（见 `config/index.ts` 与 `tsconfig.json`）
- 全局样式：`src/styles/base.scss`

### 环境变量与开关

- 接口域名：
  - 开发环境：`config/dev.ts` 的 `env.API_BASE_URL` 默认为 `"/api"`（配合 H5 代理）
  - 生产环境：`config/prod.ts` 的 `env.API_BASE_URL`（请替换为你的真实域名）
- 小程序性能开关：`TARO_MINI_BASE_LEVEL`（在终端设置，如 `TARO_MINI_BASE_LEVEL=8 pnpm dev:weapp`）
- Cookie 能力：
  - 运行时读取：`process.env.ENABLE_COOKIE`（由 `config/dev.ts` / `config/prod.ts` 的 `env.ENABLE_COOKIE` 注入）
  - 运行时常量：`ENABLE_COOKIE`（由 `config/index.ts` 的 `defineConstants` 注入；如需覆盖，可在启动/构建时设置环境变量 `ENABLE_COOKIE=true`）

---

## 常见问题（FAQ）

- H5 请求跨域：确认 `config/dev.ts` 的 `API_BASE_URL` 为 `"/api"`，并在 `config/proxy.ts` 正确配置 `target`
- 小程序无法预览/报 ES 语法问题：确认微信开发者工具里已开启增强编译/代码压缩（脚本会写入 `project.config.json`）
- `pnpm deploy:weapp` 提示找不到 CLI：确认微信开发者工具安装路径，或将 `cli` 命令加入 `PATH`
- 路由没更新：运行 `pnpm routes:gen`，并确认页面目录包含 `index.tsx`（目录名为 `components` 会被跳过）

---

## 代码规范（当前仓库状态）

- ESLint：已配置（见 `.eslintrc.cjs`）
- Prettier：已配置（见 `.prettierrc`）
- Stylelint：已配置（见 `stylelint.config.mjs`）
- Husky / Commitlint：依赖与配置已安装（`husky`、`commitlint.config.mjs`），但当前 `.husky/` 目录仅包含 husky 内置的 `_/`，尚未放置项目级 hook（如 `pre-commit`、`commit-msg`）。如需启用，请按团队约定补充 hook 文件。
