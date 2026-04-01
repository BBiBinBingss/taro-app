/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: user 业务域 API 类型
 *
 * 用途：
 * - 放置登录、当前用户信息、用户资料编辑等接口类型
 * - 作为后续会员、权限、组织等业务模块的基础用户模型
 */

/** 用户信息。 */
export interface UserInfo {
  id: number
  username: string
  email: string
  avatar?: string
  phone?: string
  createdAt?: string
  updatedAt?: string
}

/** 登录请求参数。 */
export interface LoginRequest {
  username: string
  password: string
  rememberMe?: boolean
}

/** 登录响应。 */
export interface LoginResponse {
  accessToken: string
  refreshToken?: string
  expiresIn?: number
  user?: UserInfo
}

/** 登录接口入参别名，方便业务直接语义化使用。 */
export type LoginParams = LoginRequest

/** 登录接口返回结构。 */
export interface LoginResult {
  token: string
  userInfo: UserInfo
}
