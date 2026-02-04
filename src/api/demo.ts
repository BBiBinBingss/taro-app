/*
 * @Author: bbibinbings
 * @Date: 2025-12-16 11:24:14
 * @LastEditors: bbibinbings
 * @LastEditTime: 2026-02-04 00:00:00
 * @FilePath: /taro-app/src/api/demo.ts
 * @Description: Demo API 接口定义
 */
import { get, post, postForm, upload, download } from "@/utils/request"
import type { RequestConfig, TodoItem, PageParams, PageResponse } from "@/types"

/**
 * ============ API 方法 ============
 */

/**
 * 测试 GET 请求
 * @param params 请求参数
 * @param config 请求配置
 */
export const getTest = (params?: any, config?: RequestConfig) => {
  return get<any>("/test", params, config)
}

/**
 * 测试 POST 表单请求
 * @param data 表单数据
 * @param config 请求配置
 */
export const postFormTest = (data?: any, config?: RequestConfig) => {
  return postForm<any>("/test", data, config)
}

/**
 * 测试 POST JSON 请求
 * @param data JSON 数据
 * @param config 请求配置
 */
export const postJSONTest = (data?: any, config?: RequestConfig) => {
  return post<any>("/testJSON", data, config)
}

/**
 * 测试错误处理
 */
export const testError = (config?: RequestConfig) => {
  return post<any>("/testError", null, config)
}

/**
 * 测试文件上传
 * @param file 文件对象
 * @param data 附加数据
 * @param config 请求配置
 */
export const uploadFile = (file: File | Blob, data?: any, config?: RequestConfig) => {
  return upload<{ url: string }>("/upload", file, data, config)
}

/**
 * 测试文件下载
 * @param params 请求参数
 * @param config 请求配置
 */
export const downloadFile = (params?: any, config?: RequestConfig) => {
  return download("/download", params, config)
}

/**
 * 获取 Todo 列表 (公共 API 示例)
 * H5 可直接调用,小程序需配置域名白名单
 * @param config 请求配置
 */
export const getTodoList = (config?: RequestConfig) => {
  return get<TodoItem[]>("https://jsonplaceholder.typicode.com/todos", undefined, {
    ...config,
    showLoading: false // 不显示 loading
  })
}

/**
 * 获取单个 Todo
 * @param id Todo ID
 * @param config 请求配置
 */
export const getTodoById = (id: number, config?: RequestConfig) => {
  return get<TodoItem>(`https://jsonplaceholder.typicode.com/todos/${id}`, undefined, config)
}

/**
 * ============ 业务 API 示例 ============
 */

/** 用户登录参数 */
export interface LoginParams {
  username: string
  password: string
}

/** 用户信息 */
export interface UserInfo {
  id: number
  username: string
  nickname: string
  avatar?: string
  email?: string
}

/**
 * 用户登录
 * @param data 登录数据
 */
export const login = (data: LoginParams) => {
  return post<{ token: string; userInfo: UserInfo }>("/api/login", data)
}

/**
 * 获取用户信息
 */
export const getUserInfo = () => {
  return get<UserInfo>("/api/user/info")
}

/**
 * 更新用户信息
 * @param data 用户数据
 */
export const updateUserInfo = (data: Partial<UserInfo>) => {
  return post<UserInfo>("/api/user/update", data)
}

/**
 * 用户登出
 */
export const logout = () => {
  return post<void>("/api/logout")
}
