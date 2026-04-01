/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: User 模块统一入口
 *
 * 用途：
 * - 维护当前登录用户的 token / profile
 * - 提供持久化恢复能力，作为业务鉴权基座
 */

import { create } from "zustand"

import { STORAGE_KEYS } from "@/config"
import { getStorageItem, removeStorageItems, setStorageItem } from "@/utils/storage"

import type { StoreModuleDefinition } from "../../types"
import type { UserSession, UserStore } from "./types"

export type { UserActions, UserSession, UserState, UserStore } from "./types"

/** 用户模块初始状态。 */
export const userInitialState = {
  token: null,
  profile: null,
  hydrated: false
} satisfies Pick<UserStore, "token" | "profile" | "hydrated">

/**
 * 用户 Store。
 *
 * 约定：
 * - 登录成功后统一调用 `setSession`
 * - 退出登录时统一调用 `clearSession`
 * - App 启动时可调用 `hydrateFromStorage` 恢复本地会话
 */
export const useUserStore = create<UserStore>(set => ({
  ...userInitialState,
  setToken: token => {
    if (token) {
      setStorageItem(STORAGE_KEYS.TOKEN, token)
    } else {
      removeStorageItems([STORAGE_KEYS.TOKEN])
    }

    set({ token })
  },
  setProfile: profile => {
    if (profile) {
      setStorageItem(STORAGE_KEYS.USER_INFO, profile)
    } else {
      removeStorageItems([STORAGE_KEYS.USER_INFO])
    }

    set({ profile })
  },
  setSession: (session: UserSession | null) => {
    if (!session) {
      removeStorageItems([STORAGE_KEYS.TOKEN, STORAGE_KEYS.USER_INFO])
      set({ token: null, profile: null, hydrated: true })
      return
    }

    setStorageItem(STORAGE_KEYS.TOKEN, session.token)
    setStorageItem(STORAGE_KEYS.USER_INFO, session.profile ?? null)

    set({
      token: session.token,
      profile: session.profile ?? null,
      hydrated: true
    })
  },
  clearSession: () => {
    removeStorageItems([STORAGE_KEYS.TOKEN, STORAGE_KEYS.USER_INFO])
    set({ token: null, profile: null, hydrated: true })
  },
  hydrateFromStorage: () => {
    const token = getStorageItem<string>(STORAGE_KEYS.TOKEN)
    const profile = getStorageItem<UserSession["profile"]>(STORAGE_KEYS.USER_INFO)

    set({
      token: token || null,
      profile: profile ?? null,
      hydrated: true
    })
  }
}))

/** 组件外动作集合。 */
export const userActions = {
  setToken: (token: string | null) => useUserStore.getState().setToken(token),
  setProfile: (profile: UserSession["profile"]) => useUserStore.getState().setProfile(profile ?? null),
  setSession: (session: UserSession | null) => useUserStore.getState().setSession(session),
  clearSession: () => useUserStore.getState().clearSession(),
  hydrateFromStorage: () => useUserStore.getState().hydrateFromStorage()
}

/** 便捷选择器。 */
export const useUserToken = () => useUserStore(state => state.token)
export const useUserProfile = () => useUserStore(state => state.profile)
export const useUserReady = () => useUserStore(state => state.hydrated)

const userStore: StoreModuleDefinition<UserStore> = {
  name: "user",
  useStore: useUserStore
}

export default userStore
