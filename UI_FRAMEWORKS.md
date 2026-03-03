# UI 框架文档

## 项目 UI 框架概览

本项目采用 **Taroify** 作为主要 UI 组件库，这是一个为 Taro 框架构建的跨平台组件库，提供在 H5、微信小程序等多个平台上的一致性 UI 体验。

---

## Taroify 核心信息

### 基本信息
- **库名称**: Taroify
- **版本**: `@taroify/core@^0.9.0`, `@taroify/icons@^0.9.0`
- **类型**: UI 组件库 + 图标库
- **适用平台**: H5, 微信小程序 (WeApp), 支付宝小程序 (Alipay), 头条小程序 (TT), QQ 小程序等
- **官方文档**: https://taroify.gitee.io/
- **GitHub**: https://github.com/taroify/taroify

### 核心特性
- ✅ 跨平台组件库 - 一套代码运行在多个小程序平台和 H5
- ✅ 按需加载 - 通过 `vite-plugin-style-import` 实现自动样式导入
- ✅ REM 自适应 - 自动适配不同屏幕尺寸
- ✅ TypeScript 支持 - 完整的类型定义
- ✅ 主题定制 - 支持 CSS 变量自定义主题

### 项目中的配置

**vite 插件配置** (`config/index.ts`):
```typescript
// 通过 vite-plugin-style-import 实现 Taroify 的按需加载
styleImport({
  libs: [
    {
      libraryName: '@taroify/core',
      libraryDirectory: 'style',
      insStyle: (name) => `@taroify/core/style/index.scss`
    }
  ]
})
```

**样式适配** (`src/styles/taro-ui.css`):
- 提供 REM 单位配置以适配不同设备

---

## 项目中使用的组件

### 1. 核心组件 (`@taroify/core`)

| 组件名称 | 用途 | 使用位置 |
|---------|------|---------|
| **Button** | 按钮组件 | `src/pages/index/index.tsx`, `src/components/ErrorBoundary/index.tsx` |
| **Flex** | 弹性布局容器 | `src/pages/index/index.tsx` |
| **Avatar** | 头像组件 | `src/pages/index/index.tsx` |
| **TextEllipsis** | 文本省略号 | `src/pages/index/index.tsx` |

### 2. 图标库 (`@taroify/icons`)

| 图标名称 | 用途 | 使用位置 |
|---------|------|---------|
| **ArrowLeft** | 返回箭头图标 | `src/components/Navbar/index.tsx` |

---

## 组件使用示例

### Button 组件
```tsx
import { Button } from "@taroify/core";

<Button onClick={handleClick}>点击我</Button>
<Button type="primary" size="large">主要按钮</Button>
<Button type="danger" loading>加载中...</Button>
```

### Flex 布局
```tsx
import { Flex } from "@taroify/core";

<Flex justify="center" align="center" gap={10}>
  <div>左侧内容</div>
  <div>右侧内容</div>
</Flex>
```

### Avatar 头像
```tsx
import { Avatar } from "@taroify/core";

<Avatar src="https://example.com/avatar.jpg" size={40} />
<Avatar src={imageUrl} shape="round" />
```

### TextEllipsis 文本省略
```tsx
import { TextEllipsis } from "@taroify/core";

<TextEllipsis content="这是一段很长的文本，将被省略号截断" rows={2} />
```

### 图标使用
```tsx
import ArrowLeft from "@taroify/icons/ArrowLeft";

<ArrowLeft onClick={goBack} />
```

---

## 样式定制

### CSS 变量定制主题
Taroify 支持通过 CSS 变量定制主题。可以在全局样式中覆盖：

```scss
// src/styles/base.scss
:root {
  // 主色
  --taroify-primary-color: #1890ff;
  // 成功色
  --taroify-success-color: #52c41a;
  // 警告色
  --taroify-warning-color: #faad14;
  // 错误色
  --taroify-danger-color: #ff4d4f;
}
```

### 导入全局样式
在 `src/app.tsx` 中已导入：
```tsx
import "./app.scss";
import "./styles/taro-ui.css";
```

---

## 最佳实践

### 1. 按需导入
始终从 `@taroify/core` 按需导入组件：
```tsx
// ✅ 推荐
import { Button, Flex } from "@taroify/core";

// ❌ 避免
import Taroify from "@taroify/core";
Taroify.Button
```

### 2. 响应式设计
利用 Taroify 的 Flex 组件实现响应式布局：
```tsx
<Flex wrap="wrap" justify="space-between">
  {items.map(item => <Item key={item.id} {...item} />)}
</Flex>
```

### 3. 类型安全
充分利用 TypeScript 类型定义：
```tsx
import { ButtonProps } from "@taroify/core";

interface MyButtonProps extends ButtonProps {
  customProp?: string;
}
```

### 4. 扩展组件
通过继承或包装 Taroify 组件来创建项目特定的组件：
```tsx
// src/components/PrimaryButton/index.tsx
import { Button, ButtonProps } from "@taroify/core";

export const PrimaryButton: React.FC<ButtonProps> = (props) => (
  <Button type="primary" {...props} />
);
```

---

## 常见问题

### Q: 如何在微信小程序中使用 Taroify？
A: Taroify 原生支持微信小程序。构建命令为：
```bash
npm run build:weapp
```

### Q: 如何修改组件的样式？
A: 方案有两种：
1. 使用 CSS 变量定制主题（推荐）
2. 通过 `className` 和 `style` props 覆盖样式

### Q: Taroify 有多少个组件？
A: Taroify 提供 40+ 个高质量组件，覆盖按钮、表单、布局、反馈等常见场景。详见[官方文档](https://taroify.gitee.io/)。

---

## 相关资源

- 📖 [Taroify 官方文档](https://taroify.gitee.io/)
- 🎨 [Taroify 在线体验](https://taroify.gitee.io/demo/index)
- 🐙 [GitHub 仓库](https://github.com/taroify/taroify)
- 🔧 [Taro 官方文档](https://docs.tarojs.org/)

---

## 版本更新

当前项目使用：
- `@taroify/core@^0.9.0`
- `@taroify/icons@^0.9.0`

查看最新版本：
```bash
npm view @taroify/core versions
npm view @taroify/icons versions
```

升级到最新版本：
```bash
npm update @taroify/core @taroify/icons
```

---

*最后更新: 2024年 | Taro v4.1.9*
