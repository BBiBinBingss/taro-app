# 类型定义管理说明

## 📋 概述

所有 TypeScript 类型定义都在各自的**功能模块**中本地定义，不再集中在 `types` 目录。每个模块通过各自的 `types.ts` 文件管理自己的类型。

## 📁 类型定义位置

| 模块          | 类型文件                  | 说明                           |
| ------------- | ------------------------- | ------------------------------ |
| **API**       | `src/api/types.ts`        | API 接口、数据模型、业务类型   |
| **Hook**      | `src/hooks/types.ts`      | 自定义 Hook 的选项、返回值类型 |
| **Component** | `src/components/types.ts` | 组件 Props、状态、事件类型     |
| **Config**    | `src/config/types.ts`     | 应用配置、环境信息类型         |
| **Router**    | `src/router/types.ts`     | 路由、守卫、导航相关类型       |
| **Store**     | `src/store/types.ts`      | Redux 状态、Action 类型        |
| **Utils**     | `src/utils/types.ts`      | 工具函数、请求相关类型         |

## 🚀 使用方式

### 方式1：按需导入（推荐）

```typescript
// 在 API 模块中使用 API 类型
import type { TodoItem, PageResponse } from "@/api/types"

const todos: TodoItem[] = []
const response: PageResponse<TodoItem> = { list: [], total: 0, page: 1, pageSize: 10 }
```

### 方式2：统一导出

```typescript
// 从 @/types 导出统一引入
import type { TodoItem, PageResponse, NavbarProps, UseRequestResult } from "@/types"
```

### 方式3：全部导入（按功能分类）

```typescript
// 导入整个模块的类型
import type * as ApiTypes from "@/api/types"
import type * as HookTypes from "@/hooks/types"

const todo: ApiTypes.TodoItem = { ... }
const result: HookTypes.UseRequestResult = { ... }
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
// src/api/types.ts
export interface NewDataType {
  id: number
  name: string
  // ...
}
```

### 例2：添加 Component 类型

```typescript
// src/components/types.ts
export interface NewComponentProps {
  title: string
  onSubmit?: () => void
  // ...
}
```

### 例3：添加 Hook 类型

```typescript
// src/hooks/types.ts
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

## 🔄 类型导出流向

```
src/api/types.ts ─────┐
src/hooks/types.ts ───┤
src/components/types.ts ├─→ src/types/index.ts ──→ 全局导出
src/config/types.ts ───┤
src/router/types.ts ───┤
src/store/types.ts ────┤
src/utils/types.ts ────┘
```

## 💡 最佳实践

1. ✅ 在模块本地 `types.ts` 中定义类型
2. ✅ 使用明确的类型名称和 JSDoc 注释
3. ✅ 按需导入，避免通配符导入
4. ✅ 保持类型和实现文件在同一模块
5. ✅ 定期整理未使用的类型定义

## 🗂️ 典型的模块结构

```
src/api/
├── types.ts          # ← 所有 API 相关类型定义
├── demo.ts
├── index.ts
└── ...

src/components/
├── types.ts          # ← 所有组件类型定义
├── Navbar/
├── ErrorBoundary/
└── ...

src/hooks/
├── types.ts          # ← 所有 Hook 类型定义
├── useRequest.ts
├── useToggle.ts
└── ...
```

## 📚 查看完整类型列表

执行以下命令查看所有类型定义：

```bash
# 查看 API 类型
grep -n "^export" src/api/types.ts

# 查看 Hook 类型
grep -n "^export" src/hooks/types.ts

# 查看所有类型
find src -name "types.ts" -exec grep -n "^export" {} +
```

---

**更新时间**: 2026-02-05
