/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: user 业务域 API
 *
 * 用途：
 * - 统一收口登录、用户信息、资料更新等接口
 * - 作为后续权限、组织、角色等模块接入的起点
 */

import { get, post } from "@/utils/request"

import type { LoginParams, LoginResult, UserInfo } from "./types"

export type { LoginParams, LoginResult, LoginRequest, LoginResponse, UserInfo } from "./types"

/** 用户登录。 */
export const login = (data: LoginParams) => {
  return post<LoginResult>("/api/login", data)
}

/** 获取当前登录用户信息。 */
export const getUserInfo = () => {
  return get<UserInfo>("/api/user/info")
}

/** 更新当前登录用户信息。 */
export const updateUserInfo = (data: Partial<UserInfo>) => {
  return post<UserInfo>("/api/user/update", data)
}

/** 用户退出登录。 */
export const logout = () => {
  return post<void>("/api/logout")
}

/**
 * 模拟登录。
 *
 * 用途：
 * - 基础框架阶段本地演示登录闭环
 * - 后续接入真实接口时可直接删除或替换
 */
export async function mockLogin(data: LoginParams): Promise<LoginResult> {
  const username = data.username.trim() || "demo_user"

  return Promise.resolve({
    token: `token_${Date.now()}`,
    userInfo: {
      id: 1,
      username,
      email: `${username}@example.com`
    }
  })
}
