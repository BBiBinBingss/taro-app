# 类型定义管理说明

## 📋 概述

所有 TypeScript 类型定义都在各自的**功能模块**中本地定义，不再保留中心化的统一类型出口。项目内部统一采用“**模块直引、类型就近定义**”的方式。

## 📁 类型定义位置

- **API**：`src/api/common/types.ts`、`src/api/user/types.ts`，按业务域拆分接口类型
- **Hook**：`src/hooks/use*.types.ts`，每个 Hook 自己维护类型
- **Component**：`src/components/*/types.ts`，每个组件自己维护 Props / 状态
- **Config**：`src/config/types.ts`，配置中心公共类型
- **Router**：`src/router/types.ts`，路由与守卫类型
- **Store**：`src/store/types.ts`，Zustand 公共类型
- **Utils**：`src/utils/types.ts`，工具层与请求层公共类型

## 🚀 使用方式

### 方式1：按需导入（推荐）

```typescript
// 在 API 模块中使用 API 类型
import type { TodoItem, PageResponse } from "@/api/common/types"

const todos: TodoItem[] = []
const response: PageResponse<TodoItem> = { list: [], total: 0, page: 1, pageSize: 10 }
```

### 方式2：按模块整组导入

```typescript
// 导入某个业务域的类型集合
import type * as CommonApiTypes from "@/api/common/types"
import type * as UserApiTypes from "@/api/user/types"

const todo: CommonApiTypes.TodoItem = { ... }
const user: UserApiTypes.UserInfo = { id: 1, username: "demo", email: "demo@example.com" }
```

## ✨ 优势

1. **📦 按功能模块化** - 类型与代码同居一处，易于维护
2. **🔍 清晰的依赖关系** - 快速找到类型定义和使用的地方
3. **🎯 精准导入** - 只导入需要的类型，减少束缚
4. **♻️ 易于扩展** - 添加新类型无需修改中央类型文件
5. **🚀 性能优化** - 避免一次性导入所有类型

## 📝 添加新类型

当需要添加新类型时，直接在对应模块的 `types.ts` 文件中定义：

### 例1：添加 API 类型

```typescript
// src/api/order/types.ts
export interface NewDataType {
  id: number
  name: string
  // ...
}
```

### 例2：添加 Component 类型

```typescript
// src/components/OrderCard/types.ts
export interface NewComponentProps {
  title: string
  onSubmit?: () => void
  // ...
}
```

### 例3：添加 Hook 类型

```typescript
// src/hooks/useOrderFilter.types.ts
export interface UseNewHookOptions {
  debounceWait?: number
  // ...
}

export interface UseNewHookResult {
  data: any
  loading: boolean
  // ...
}
```

## 🔄 类型组织方式

```text
src/api/common/types.ts      → 只服务 common 业务域
src/api/user/types.ts        → 只服务 user 业务域
src/components/Navbar/types.ts → 只服务 Navbar 组件
src/components/ErrorBoundary/types.ts → 只服务 ErrorBoundary 组件
src/hooks/useRequest.types.ts → 只服务 useRequest Hook
src/hooks/useDialog.types.ts  → 只服务 useDialog Hook
src/config/types.ts         → 配置中心公共类型
src/router/types.ts         → 路由公共类型
src/store/types.ts          → Store 公共类型
src/utils/types.ts          → 工具层公共类型
```

## 💡 最佳实践

1. ✅ 在模块本地 `types.ts` 中定义类型
2. ✅ 项目内部始终从功能模块直接导入
3. ✅ 使用明确的类型名称和 JSDoc 注释
4. ✅ 按需导入，避免通配符导入
5. ✅ 保持类型和实现文件在同一模块
6. ✅ 定期整理未使用的类型定义

## 🗂️ 典型的模块结构

```text
src/api/
├── common/
│   ├── index.ts
│   └── types.ts      # ← common 业务域类型
├── user/
│   ├── index.ts
│   └── types.ts      # ← user 业务域类型
└── ...

src/components/
├── Navbar/
│   ├── index.tsx
│   └── types.ts      # ← Navbar 类型定义
├── ErrorBoundary/
│   ├── index.tsx
│   └── types.ts      # ← ErrorBoundary 类型定义
└── ...

src/hooks/
├── useRequest.ts
├── useRequest.types.ts  # ← useRequest 类型定义
├── useDialog.ts
├── useDialog.types.ts   # ← useDialog 类型定义
└── ...
```

## 📚 查看完整类型列表

执行以下命令查看所有类型定义：

```bash
# 查看 common API 类型
grep -n "^export" src/api/common/types.ts

# 查看 user API 类型
grep -n "^export" src/api/user/types.ts

# 查看所有类型
find src -name "types.ts" -exec grep -n "^export" {} +
```

---

**更新时间**: 2026-04-01
