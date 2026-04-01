/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: 小程序文件上传封装
 */

import Taro from "@tarojs/taro"
import { API_CONFIG } from "@/config"

import { finishRequestLoading, getRequestHeaders, resolveRequestUrl, startRequestLoading } from "./helpers"
import { getStatusErrorMessage, handleRequestError, resolveResponseData } from "./response"
import type { ApiError, ApiResponse, RequestConfig } from "./types"

/** 通过 Taro.uploadFile 发起上传。 */
export const taroUploadFile = async <T = unknown>(
  url: string,
  filePath: string,
  formData?: Record<string, unknown>,
  config?: RequestConfig
): Promise<T> => {
  startRequestLoading(config)

  try {
    const response = await Taro.uploadFile({
      url: resolveRequestUrl(url),
      filePath,
      name: "file",
      formData,
      header: getRequestHeaders(config),
      timeout: config?.timeout ?? API_CONFIG.timeout
    })

    if (response.statusCode < 200 || response.statusCode >= 300) {
      return handleRequestError(
        {
          code: response.statusCode,
          message: getStatusErrorMessage(response.statusCode, response.data),
          data: response.data
        },
        config
      )
    }

    const rawData = response.data
    const parsed = (() => {
      if (typeof rawData === "string") {
        try {
          return JSON.parse(rawData)
        } catch {
          return rawData
        }
      }

      return rawData
    })()

    return resolveResponseData<T>(parsed as ApiResponse<T> | T)
  } catch (error) {
    const apiError: ApiError =
      (error as ApiError)?.code && (error as ApiError)?.message
        ? (error as ApiError)
        : {
            code: -1,
            message: error instanceof Error ? error.message : "上传失败",
            data: error
          }

    return handleRequestError(apiError, config)
  } finally {
    finishRequestLoading(config)
  }
}
