/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: User 模块类型定义
 */

import type { UserInfo } from "@/api/user/types"

/** 当前登录会话。 */
export interface UserSession {
  token: string
  profile?: UserInfo | null
}

/** 用户模块状态。 */
export interface UserState {
  token: string | null
  profile: UserInfo | null
  hydrated: boolean
}

/** 用户模块动作。 */
export interface UserActions {
  setToken: (token: string | null) => void
  setProfile: (profile: UserInfo | null) => void
  setSession: (session: UserSession | null) => void
  clearSession: () => void
  hydrateFromStorage: () => void
}

/** User 模块完整结构。 */
export type UserStore = UserState & UserActions
