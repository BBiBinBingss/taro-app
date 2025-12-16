/*
 * @Author: bbibinbings
 * @Date: 2025-12-16 10:21:18
 * @LastEditors: bbibinbings
 * @LastEditTime: 2025-12-16 10:21:45
 * @FilePath: /taro-app/src/utils/index.ts
 * @Description:
 */

import Taro from "@tarojs/taro"

// 通用 request 封装
export function request(options: Taro.request.Option) {
  return Taro.request(options)
}

// GET 请求
export function get(url: string, data?: Record<string, any>, options: Partial<Taro.request.Option> = {}) {
  return request({
    url,
    method: "GET",
    data,
    ...options
  })
}

// POST 请求
export function post(url: string, data?: Record<string, any>, options: Partial<Taro.request.Option> = {}) {
  return request({
    url,
    method: "POST",
    data,
    ...options
  })
}

// 文件上传
export function upload(
  url: string,
  filePath: string,
  name = "file",
  formData: Record<string, any> = {},
  options: Partial<Taro.uploadFile.Option> = {}
) {
  return Taro.uploadFile({
    url,
    filePath,
    name,
    formData,
    ...options
  })
}

// 文件下载
export function download(url: string, options: Partial<Taro.downloadFile.Option> = {}) {
  return Taro.downloadFile({
    url,
    ...options
  })
}
