/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: 存储工具模块
 */

import Taro from "@tarojs/taro"

interface StoragePayload<T> {
  value: T
  expireAt?: number
}

export function setStorageItem<T>(key: string, value: T, options?: { expiresIn?: number }): void {
  const payload: StoragePayload<T> = {
    value,
    expireAt: options?.expiresIn ? Date.now() + options.expiresIn * 1000 : undefined
  }

  try {
    Taro.setStorageSync(key, JSON.stringify(payload))
    return
  } catch {
    // ignore
  }

  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(key, JSON.stringify(payload))
    }
  } catch (error) {
    console.error("[storage] 写入失败:", error)
  }
}

export function getStorageItem<T>(key: string, fallbackValue: T | null = null): T | null {
  const rawValue = readStorageRaw(key)
  if (!rawValue) return fallbackValue

  try {
    const payload = JSON.parse(rawValue) as StoragePayload<T>

    if (payload.expireAt && payload.expireAt < Date.now()) {
      removeStorageItem(key)
      return fallbackValue
    }

    return payload.value ?? fallbackValue
  } catch {
    return rawValue as T
  }
}

export function removeStorageItem(key: string): void {
  try {
    Taro.removeStorageSync(key)
  } catch {
    // ignore
  }

  try {
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem(key)
    }
  } catch {
    // ignore
  }
}

export function removeStorageItems(keys: string[]): void {
  keys.forEach(removeStorageItem)
}

function readStorageRaw(key: string): string {
  try {
    const value = Taro.getStorageSync(key)
    if (value) return String(value)
  } catch {
    // ignore
  }

  try {
    if (typeof localStorage !== "undefined") {
      return localStorage.getItem(key) || ""
    }
  } catch {
    // ignore
  }

  return ""
}
