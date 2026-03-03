# Taro App - 企业级多端应用框架

![Taro](https://img.shields.io/badge/Taro-4.1.9-blue)
![React](https://img.shields.io/badge/React-18.0-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue)
![License](https://img.shields.io/badge/License-MIT-green)

基于 **Taro 4 + React + Vite + Redux + TypeScript**，支持微信小程序、H5、RN 多端开发，提供完整的工程化配置、自动化脚本和企业级最佳实践。

---

## 🚀 快速开始

### 环境要求

- **Node.js**: 18+ 版本
- **包管理器**: pnpm（推荐）或 npm
- **微信小程序**: 微信开发者工具

### 安装依赖

```bash
pnpm install
# 或
npm install
```

### 开发运行

#### H5 开发

```bash
npm run dev:h5
```

访问 http://localhost:10086

#### 微信小程序开发

```bash
npm run dev:weapp
```

用微信开发者工具打开 `dist` 目录

### 生产构建

```bash
# H5 构建
npm run build:h5

# 微信小程序构建
npm run build:weapp

# 其他平台
npm run build:alipay
npm run build:swan
```

---

## 📁 项目架构

```
src/
├── api/                        # API 接口层
│   └── demo.ts                # 示例 API 定义
├── assets/                     # 静态资源
├── components/                 # 公共组件
│   ├── Navbar/                # 导航栏组件
│   └── ErrorBoundary/         # 错误边界组件
├── config/                     # 配置文件
│   └── index.ts               # 应用配置中心
├── hooks/                      # 自定义 Hooks
│   ├── index.ts               # Hooks 统一导出
│   ├── useRequest.ts          # 数据请求 Hook
│   ├── useToggle.ts           # 状态切换 Hook
│   ├── useDebounce.ts         # 防抖 Hook
│   ├── useCountdown.ts        # 倒计时 Hook
│   └── useMiniProgramUpdate.ts # 小程序更新检查
├── pages/                      # 页面
│   ├── index/                 # 首页
│   └── subpackages/           # 分包页面
├── router/                     # 路由系统
│   ├── index.ts               # 路由核心逻辑 + 守卫
│   ├── config.ts              # 路由配置
│   └── types.ts               # 路由类型定义
├── store/                      # Redux 状态管理
│   ├── index.ts               # Store 配置
│   ├── hooks.ts               # Redux Hooks
│   ├── types.ts               # 类型定义
│   └── reducers/              # Reducers
│       ├── index.ts           # Reducers 合并
│       └── counter.ts         # Counter 示例模块
├── styles/                     # 全局样式
│   ├── base.scss              # 基础样式
│   └── taro-ui.css            # Taro UI 样式
├── utils/                      # 工具函数
│   ├── index.ts               # 工具函数统一导出
│   ├── common.ts              # 通用工具函数
│   ├── request.ts             # HTTP 请求封装
│   └── env.ts                 # 环境判断
├── app.config.ts              # App 配置
├── app.scss                   # App 样式
└── app.tsx                    # App 入口
```

---

## 🎯 核心功能

### 1. 配置管理

集中式配置管理，支持环境变量、API 配置、存储 Key、路由配置统一管理。

```typescript
// src/config/index.ts
import { ENV, API_CONFIG, STORAGE_KEYS, ROUTER_CONFIG } from "@/config"

console.log(ENV.isDev) // 是否开发环境
console.log(API_CONFIG.baseURL) // API 基础路径
console.log(STORAGE_KEYS.TOKEN) // 存储 Token 的键名
```

### 2. 状态管理 (Redux)

现代化的 Redux 架构，支持同步和异步 Action。

```typescript
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { counterActions, counterAsyncActions } from '@/store'

function MyComponent() {
  const dispatch = useAppDispatch()
  const count = useAppSelector(s => s.counter.value)

  return (
    <View>
      <Text>{count}</Text>
      <Button onClick={() => dispatch(counterActions.increment())}>+1</Button>
      <Button onClick={() => dispatch(counterAsyncActions.incrementAsync(1000))}>+1 (延迟)</Button>
    </View>
  )
}
```

### 3. 网络请求

完善的 HTTP 请求封装，支持自动 Token 管理、Loading 处理、错误统一处理。

```typescript
import { get, post, postForm, upload, download } from '@/utils/request'
import { useRequest } from '@/hooks'

// 方式1: 直接调用
const fetchData = async () => {
  try {
    const data = await get('/api/data')
    console.log(data)
  } catch (error) {
    console.error(error)
  }
}

// 方式2: 使用 Hook (推荐)
function MyComponent() {
  const { data, loading, error, refresh, run } = useRequest(
    () => get('/api/data'),
    {
      manual: false,
      onSuccess: (data) => console.log('成功', data),
      onError: (err) => console.error('失败', err),
      debounceWait: 300,      // 防抖
      pollingInterval: 5000   // 轮询
    }
  )

  if (loading) return <Text>加载中...</Text>
  if (error) return <Text>加载失败</Text>

  return (
    <View>
      <Text>{JSON.stringify(data)}</Text>
      <Button onClick={() => refresh()}>刷新</Button>
    </View>
  )
}
```

### 4. 路由系统

支持路由守卫、鉴权拦截、参数拼接。

```typescript
import { router, ROUTES } from "@/router"

// 普通跳转
router.to(ROUTES.index, { params: { id: 1 } })

// 其他跳转方式
router.redirect("/pages/login/index")
router.relaunch("/pages/home/index")
router.tab("/pages/index/index")
router.back()
```

**路由守卫配置** - 在页面 `index.config.ts` 中声明：

```typescript
// src/pages/user/index.config.ts
export const routeMeta = {
  auth: "protected" as const // 需要登录
}

export default definePageConfig({
  navigationBarTitleText: "用户页面"
})
```

### 5. 自定义 Hooks

#### useRequest - 数据请求

```typescript
const { data, loading, error, run, refresh, mutate } = useRequest(() => get("/api/users"), { manual: false })
```

#### useToggle - 状态切换

```typescript
const { state, toggle, setTrue, setFalse } = useToggle(false)
```

#### useDebounce - 防抖

```typescript
const debouncedValue = useDebounce(searchValue, 500)
```

#### useCountdown - 倒计时

```typescript
const { seconds, isRunning, start, pause, reset } = useCountdown(60, {
  onEnd: () => console.log("倒计时结束")
})
```

### 6. 工具函数

40+ 实用工具函数覆盖常见场景：

```typescript
import {
  debounce,
  throttle,
  deepClone,
  formatDate,
  formatNumber,
  maskPhone,
  setStorage,
  getStorage,
  copyToClipboard,
  sleep,
  unique,
  isEmpty
} from "@/utils"

// 防抖
const handleSearch = debounce(keyword => {
  console.log("搜索:", keyword)
}, 500)

// 日期格式化
const date = formatDate(new Date(), "YYYY-MM-DD HH:mm:ss")

// 存储(支持过期时间)
setStorage("key", { data: "value" }, 3600) // 1小时后过期
const data = getStorage("key")

// 数字格式化
const num = formatNumber(1234567.89, 2) // "1,234,567.89"
```

### 7. 错误边界

React 错误捕获、友好的错误 UI、支持自定义处理。

```typescript
import ErrorBoundary from '@/components/ErrorBoundary'

<ErrorBoundary
  onError={(error, info) => {
    // 上报错误到监控平台
    console.error(error, info)
  }}
>
  <YourComponent />
</ErrorBoundary>
```

### 8. Navbar 组件

优化的导航栏组件，支持固定定位、安全区适配、自定义返回。

```typescript
import Navbar from '@/components/Navbar'

<Navbar
  title="页面标题"
  fixed={true}
  background="#fff"
  color="#333"
  showBack={true}
  onBack={() => Taro.navigateBack()}
  right={<View>自定义内容</View>}
/>
```

### 9. UI 框架 - Taroify

本项目采用 **Taroify** 作为主要 UI 组件库，这是一个为 Taro 框架构建的跨平台组件库。

#### Taroify 核心信息

- **库名称**: Taroify
- **版本**: `@taroify/core@^0.9.0`, `@taroify/icons@^0.9.0`
- **类型**: UI 组件库 + 图标库
- **适用平台**: H5, 微信小程序 (WeApp), 支付宝小程序 (Alipay), 头条小程序 (TT), QQ 小程序等
- **官方文档**: https://taroify.gitee.io/
- **GitHub**: https://github.com/taroify/taroify

#### 核心特性

- ✅ 跨平台组件库 - 一套代码运行在多个小程序平台和 H5
- ✅ 按需加载 - 通过 `vite-plugin-style-import` 实现自动样式导入
- ✅ REM 自适应 - 自动适配不同屏幕尺寸
- ✅ TypeScript 支持 - 完整的类型定义
- ✅ 主题定制 - 支持 CSS 变量自定义主题

#### 项目中使用的组件

| 组件名称         | 用途         | 使用位置                                                              |
| ---------------- | ------------ | --------------------------------------------------------------------- |
| **Button**       | 按钮组件     | `src/pages/index/index.tsx`, `src/components/ErrorBoundary/index.tsx` |
| **Flex**         | 弹性布局容器 | `src/pages/index/index.tsx`                                           |
| **Avatar**       | 头像组件     | `src/pages/index/index.tsx`                                           |
| **TextEllipsis** | 文本省略号   | `src/pages/index/index.tsx`                                           |
| **ArrowLeft**    | 返回箭头图标 | `src/components/Navbar/index.tsx`                                     |

#### 组件使用示例

**Button 组件**

```tsx
import { Button } from "@taroify/core"

<Button onClick={handleClick}>点击我</Button>
<Button type="primary" size="large">主要按钮</Button>
<Button type="danger" loading>加载中...</Button>
```

**Flex 布局**

```tsx
import { Flex } from "@taroify/core"
;<Flex justify="center" align="center" gap={10}>
  <div>左侧内容</div>
  <div>右侧内容</div>
</Flex>
```

**Avatar 头像**

```tsx
import { Avatar } from "@taroify/core"

<Avatar src="https://example.com/avatar.jpg" size={40} />
<Avatar src={imageUrl} shape="round" />
```

**TextEllipsis 文本省略**

```tsx
import { TextEllipsis } from "@taroify/core"
;<TextEllipsis content="这是一段很长的文本，将被省略号截断" rows={2} />
```

#### 样式定制

Taroify 支持通过 CSS 变量定制主题。可以在全局样式中覆盖：

```scss
// src/styles/base.scss
:root {
  --taroify-primary-color: #1890ff; // 主色
  --taroify-success-color: #52c41a; // 成功色
  --taroify-warning-color: #faad14; // 警告色
  --taroify-danger-color: #ff4d4f; // 错误色
}
```

#### 最佳实践

✅ 按需导入组件

```tsx
import { Button, Flex } from "@taroify/core" // 推荐
```

✅ 利用 Flex 实现响应式布局

```tsx
<Flex wrap="wrap" justify="space-between">
  {items.map(item => (
    <Item key={item.id} {...item} />
  ))}
</Flex>
```

✅ 充分利用 TypeScript 类型定义

```tsx
import { ButtonProps } from "@taroify/core"

interface MyButtonProps extends ButtonProps {
  customProp?: string
}
```

✅ 创建项目特定的组件

```tsx
// src/components/PrimaryButton/index.tsx
import { Button, ButtonProps } from "@taroify/core"

export const PrimaryButton: React.FC<ButtonProps> = props => <Button type="primary" {...props} />
```

#### 常见问题

**Q: 如何在微信小程序中使用 Taroify？**
A: Taroify 原生支持微信小程序。构建命令为 `npm run build:weapp`

**Q: 如何修改组件的样式？**
A: 使用 CSS 变量定制主题（推荐）或通过 `className` 和 `style` props 覆盖样式

**Q: Taroify 有多少个组件？**
A: 提供 40+ 个高质量组件，覆盖按钮、表单、布局、反馈等常见场景。详见[官方文档](https://taroify.gitee.io/)

---

## 📚 开发指南

### 新增页面

```bash
# 交互式生成页面
npm run gen

# 或手动创建
mkdir -p src/pages/user
touch src/pages/user/index.tsx
touch src/pages/user/index.scss
touch src/pages/user/index.config.ts

# 生成路由
npm run routes:gen
```

### 新增 API

```typescript
// src/api/user.ts
import { get, post } from "@/utils/request"

export interface User {
  id: number
  name: string
  email: string
}

/**
 * 获取用户列表
 */
export const getUserList = () => {
  return get<User[]>("/api/users")
}

/**
 * 创建用户
 */
export const createUser = (data: Partial<User>) => {
  return post<User>("/api/users", data)
}
```

### 新增 Redux 模块

```typescript
// src/store/reducers/user.ts
import type { UserState } from "../types"

const initialState: UserState = {
  userInfo: null,
  isLogin: false
}

export default function userReducer(state = initialState, action) {
  switch (action.type) {
    case "user/setUserInfo":
      return { ...state, userInfo: action.payload }
    case "user/setIsLogin":
      return { ...state, isLogin: action.payload }
    default:
      return state
  }
}

export const userActions = {
  setUserInfo: userInfo => ({
    type: "user/setUserInfo",
    payload: userInfo
  }),
  setIsLogin: isLogin => ({
    type: "user/setIsLogin",
    payload: isLogin
  })
}
```

### 新增 Hook

```typescript
// src/hooks/useAuth.ts
import { useState, useEffect } from "react"
import { getStorage } from "@/utils"
import { STORAGE_KEYS } from "@/config"

export function useAuth() {
  const [isLogin, setIsLogin] = useState(false)
  const [user, setUser] = useState(null)

  useEffect(() => {
    const token = getStorage(STORAGE_KEYS.TOKEN)
    const userInfo = getStorage(STORAGE_KEYS.USER_INFO)
    setIsLogin(!!token)
    setUser(userInfo)
  }, [])

  return { isLogin, user }
}
```

---

## 🔧 工程化配置

### 环境配置

```typescript
// config/dev.ts - 开发环境
export default defineConfig({
  env: {
    API_BASE_URL: "/api" // H5 代理地址
  }
})

// config/prod.ts - 生产环境
export default defineConfig({
  env: {
    API_BASE_URL: "https://api.example.com" // 真实 API 地址
  }
})
```

### 应用配置

```typescript
// src/config/index.ts
export const API_CONFIG = {
  baseURL: process.env.API_BASE_URL || "",
  timeout: 10000
}

export const STORAGE_KEYS = {
  TOKEN: "token",
  USER_INFO: "userInfo"
}

export const ROUTER_CONFIG = {
  LOGIN_PATH: "pages/subpackages/login/login/index",
  HOME_PATH: "pages/index/index"
}
```

### H5 跨域代理

```typescript
// config/index.ts
const h5ProxyList = [
  {
    source: "/api",
    target: "https://dev-api.example.com"
  }
]
```

### 路径别名

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"],
      "@api": ["./src/api"],
      "@components": ["./src/components"],
      "@utils": ["./src/utils"]
    }
  }
}
```

---

## 📦 可用脚本

| 命令                   | 说明                     |
| ---------------------- | ------------------------ |
| `npm run gen`          | 交互式生成页面/组件/路由 |
| `npm run routes:gen`   | 生成/刷新路由文件        |
| `npm run dev:h5`       | H5 开发模式              |
| `npm run dev:weapp`    | 微信小程序开发模式       |
| `npm run build:h5`     | H5 构建                  |
| `npm run build:weapp`  | 微信小程序构建           |
| `npm run deploy:weapp` | 小程序打包上传           |

---

## 🎨 最佳实践

### 代码规范

- ✅ 使用 TypeScript 严格模式获得完整类型提示
- ✅ 遵循 ESLint 规范（已配置 `.eslintrc.cjs`）
- ✅ 使用 Prettier 统一代码风格（已配置 `.prettierrc`）
- ✅ 使用 Husky + Lint-staged 自动检查提交代码

### 性能优化

- ✅ 使用 `memo` 避免不必要的重渲染
- ✅ 使用 `useMemo` 和 `useCallback` 缓存计算和函数
- ✅ 懒加载路由和组件
- ✅ 合理使用 Redux 状态，避免过度使用

### 错误处理

- ✅ 统一的请求错误拦截和处理
- ✅ 使用错误边界保护组件树
- ✅ 友好的错误提示给用户
- ✅ 错误日志上报到监控平台

### 代码组织

- ✅ 功能模块化，单一职责
- ✅ 关注点分离（容器组件 vs 展示组件）
- ✅ 可复用性优先
- ✅ 清晰的代码注释和文档

---

## �� 常见问题

### H5 请求跨域

**问题**: H5 开发时请求被 CORS 阻止

**解决方案**:

1. 确认 `config/dev.ts` 的 `API_BASE_URL` 为 `/api`
2. 在 `config/index.ts` 的 `h5ProxyList` 配置正确的代理地址
3. 重启开发服务器

### 小程序无法预览

**问题**: 微信开发者工具打开后显示白屏或错误

**解决方案**:

1. 确认 `dist` 目录存在
2. 在微信开发者工具中启用"增强编译"
3. 清除编译缓存重试

### 路由没有自动生成

**问题**: 新增页面后路由没有更新

**解决方案**:

1. 确认页面目录包含 `index.tsx`
2. 运行 `npm run routes:gen` 刷新路由
3. 注意 `components` 目录会被跳过

### Redux 状态未更新

**问题**: dispatch 后状态没有变化

**解决方案**:

1. 确认 reducer 正确返回新状态（不要直接修改）
2. 检查 action type 是否正确
3. 使用 Redux DevTools 调试状态变化

---

## 📚 相关资源

- [Taro 官方文档](https://taro-docs.jd.com/)
- [React 官方文档](https://react.dev/)
- [Redux 官方文档](https://redux.js.org/)
- [TypeScript 官方文档](https://www.typescriptlang.org/)
- [Taroify 组件库](https://taroify.gitee.io/)

---

## 📝 项目依赖

### 核心依赖

- `@tarojs/taro`: ^4.1.9 - Taro 框架核心
- `react`: ^18.0.0 - React 框架
- `react-redux`: ^9.2.0 - React Redux 绑定
- `redux`: ^5.0.1 - Redux 状态管理
- `redux-thunk`: ^3.1.0 - 异步 Action 支持
- `axios`: ^1.13.2 - HTTP 请求库
- `taro-ui`: ^3.1.0 - Taro UI 组件库

### 开发依赖

- `typescript`: ^5.4.5 - TypeScript 类型支持
- `sass`: ^1.75.0 - SCSS 预处理
- `eslint`: ^8.57.0 - 代码检查
- `husky`: ^9.1.7 - Git Hooks
- `lint-staged`: ^16.1.2 - 暂存区文件检查

---

## 🚀 后续优化方向

- [ ] 接入 Redux Toolkit 简化 Redux 代码
- [ ] 添加单元测试和 E2E 测试覆盖
- [ ] 集成错误监控和性能监控（Sentry）
- [ ] 添加国际化支持 (i18n)
- [ ] 优化构建配置和减少包体积
- [ ] 添加 PWA 支持（H5）
- [ ] 实现主题切换功能
- [ ] 添加更多业务组件库

---

## 📄 许可证

MIT License - 详见 [LICENSE](./LICENSE) 文件

---

## 👥 贡献指南

欢迎提交 Issue 和 Pull Request！

---

**维护者**: BBiBinBings  
**最后更新**: 2026-02-04  
**版本**: 1.0.0
