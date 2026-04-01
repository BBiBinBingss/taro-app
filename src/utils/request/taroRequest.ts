/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: 基于 Taro.request 的统一请求实现
 */

import Taro from "@tarojs/taro"
import { API_CONFIG, MODULE_CONFIG, ROUTER_CONFIG, STORAGE_KEYS } from "@/config"
import { userActions } from "@/store/modules/user"
import { removeStorageItems } from "@/utils/storage"

import {
  appendTimestampParam,
  finishRequestLoading,
  getRequestHeaders,
  normalizeMethod,
  resolveRequestUrl,
  shouldAppendTimestamp,
  startRequestLoading
} from "./helpers"
import { getStatusErrorMessage, handleRequestError, resolveResponseData } from "./response"
import type { ApiError, ApiResponse, RequestConfig } from "./types"

const handleUnauthorized = () => {
  try {
    userActions.clearSession()
    removeStorageItems([STORAGE_KEYS.TOKEN, STORAGE_KEYS.USER_INFO])

    Taro.navigateTo({
      url: `/${ROUTER_CONFIG.LOGIN_PATH}`
    }).catch(() => {
      Taro.reLaunch({ url: `/${ROUTER_CONFIG.LOGIN_PATH}` })
    })
  } catch (error) {
    console.error("[Request] handleUnauthorized failed:", error)
  }
}

/** 统一请求入口。 */
export const taroRequest = async <T = unknown>(config: RequestConfig): Promise<T> => {
  const method = normalizeMethod(config.method)
  const url = resolveRequestUrl(config.url || "")
  const headers = getRequestHeaders(config)
  const resolvedParams = shouldAppendTimestamp(config, method) ? appendTimestampParam(config.params) : config.params
  const requestData = ["GET", "DELETE", "HEAD", "OPTIONS"].includes(method) ? resolvedParams : config.data

  startRequestLoading(config)

  if (MODULE_CONFIG.request.enableLog) {
    console.log("[Request]", {
      url,
      method,
      params: resolvedParams,
      data: config.data
    })
  }

  try {
    const useArrayBufferResponse = config.responseType === "arraybuffer" || config.responseType === "blob"

    const response = await Taro.request<ApiResponse<T> | T>({
      url,
      method,
      data: requestData,
      header: headers,
      timeout: config.timeout ?? API_CONFIG.timeout,
      dataType: "json",
      responseType: useArrayBufferResponse ? "arraybuffer" : "text"
    })

    if (response.statusCode === 401) {
      handleUnauthorized()
      return handleRequestError(
        {
          code: 401,
          message: "未登录或登录已过期",
          data: response.data
        },
        config
      )
    }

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

    if (MODULE_CONFIG.request.enableLog) {
      console.log("[Response]", {
        url,
        data: response.data
      })
    }

    if (config.responseType === "blob" && response.data instanceof ArrayBuffer && typeof Blob !== "undefined") {
      return new Blob([response.data]) as T
    }

    return resolveResponseData<T>(response.data)
  } catch (error) {
    const apiError: ApiError =
      (error as ApiError)?.code && (error as ApiError)?.message
        ? (error as ApiError)
        : {
            code: -1,
            message: error instanceof Error ? error.message : "网络请求失败",
            data: error
          }

    if (apiError.code === 401) {
      handleUnauthorized()
    }

    return handleRequestError(apiError, config)
  } finally {
    finishRequestLoading(config)
  }
}
