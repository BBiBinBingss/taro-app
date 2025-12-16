import { get, post, postJSON, upload, download } from "../utils/request"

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
