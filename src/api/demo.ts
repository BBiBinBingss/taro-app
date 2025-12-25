/*
 * @Author: bbibinbings
 * @Date: 2025-12-16 11:24:14
 * @LastEditors: bbibinbings
 * @LastEditTime: 2025-12-25 11:33:33
 * @FilePath: /taro-app/src/api/demo.ts
 * @Description:
 */
import { get, post, postJSON, upload, download } from "@utils/request"

export type PublicTodo = {
  userId: number
  id: number
  title: string
  completed: boolean
}

/**
 * 测试 GET 接口
 */
export const GetTest = (params?: any) => get("test", params)

/**
 * 测试 POST 表单接口
 */
export const GetTest2 = (params?: any) => post("test", params)

/**
 * 测试 POST JSON 接口
 */
export const GetTest3 = (params?: any) => postJSON("testJSON", params)

/**
 * 测试 POST JSON 错误接口
 */
export const GetTest4 = () => postJSON("testError")

/**
 * 测试文件上传
 */
export const UploadDemo = (file: File | Blob, data?: any) => upload("upload", file, data)

/**
 * 测试文件下载
 */
export const DownloadDemo = (params?: any) => download("download", params)

/**
 * 公共示例（H5 可直接跑通；小程序端需把域名加入 request 合法域名）
 */
export const FetchPublicTodo = () => get<PublicTodo>("https://jsonplaceholder.typicode.com/todos/1")
