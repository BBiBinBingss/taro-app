/*
 * @Author: bbibinbings
 * @Date: 2026-02-04
 * @LastEditors: bbibinbings
 * @LastEditTime: 2026-02-04 00:00:00
 * @FilePath: /taro-app/src/utils/common.ts
 * @Description: 通用工具函数
 */

import Taro from "@tarojs/taro"

/**
 * 防抖函数
 * @param func 要防抖的函数
 * @param wait 等待时间(ms)
 * @param immediate 是否立即执行
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
  immediate = false
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null

  return function (this: any, ...args: Parameters<T>) {
    const context = this
    const later = () => {
      timeout = null
      if (!immediate) func.apply(context, args)
    }

    const callNow = immediate && !timeout
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(later, wait)

    if (callNow) func.apply(context, args)
  }
}

/**
 * 节流函数
 * @param func 要节流的函数
 * @param wait 等待时间(ms)
 */
export function throttle<T extends (...args: any[]) => any>(func: T, wait: number): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null
  let previous = 0

  return function (this: any, ...args: Parameters<T>) {
    const context = this
    const now = Date.now()
    const remaining = wait - (now - previous)

    if (remaining <= 0 || remaining > wait) {
      if (timeout) {
        clearTimeout(timeout)
        timeout = null
      }
      previous = now
      func.apply(context, args)
    } else if (!timeout) {
      timeout = setTimeout(() => {
        previous = Date.now()
        timeout = null
        func.apply(context, args)
      }, remaining)
    }
  }
}

/**
 * 深拷贝
 * @param obj 要拷贝的对象
 */
export function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== "object") return obj
  if (obj instanceof Date) return new Date(obj.getTime()) as any
  if (obj instanceof Array) return obj.map(item => deepClone(item)) as any
  if (obj instanceof Object) {
    const clonedObj = {} as T
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = deepClone(obj[key])
      }
    }
    return clonedObj
  }
  return obj
}

/**
 * 格式化日期
 * @param date 日期对象或时间戳
 * @param format 格式化字符串 (YYYY-MM-DD HH:mm:ss)
 */
export function formatDate(date: Date | number | string, format = "YYYY-MM-DD HH:mm:ss"): string {
  const d = date instanceof Date ? date : new Date(date)
  if (isNaN(d.getTime())) return ""

  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  const hours = String(d.getHours()).padStart(2, "0")
  const minutes = String(d.getMinutes()).padStart(2, "0")
  const seconds = String(d.getSeconds()).padStart(2, "0")

  return format
    .replace("YYYY", String(year))
    .replace("MM", month)
    .replace("DD", day)
    .replace("HH", hours)
    .replace("mm", minutes)
    .replace("ss", seconds)
}

/**
 * 相对时间格式化
 * @param date 日期对象或时间戳
 */
export function formatRelativeTime(date: Date | number | string): string {
  const d = date instanceof Date ? date : new Date(date)
  if (isNaN(d.getTime())) return ""

  const now = Date.now()
  const diff = now - d.getTime()
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (seconds < 60) return "刚刚"
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 7) return `${days}天前`

  return formatDate(d, "YYYY-MM-DD")
}

/**
 * 生成唯一 ID
 */
export function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

/**
 * 数字格式化(千分位)
 * @param num 数字
 * @param decimals 小数位数
 */
export function formatNumber(num: number, decimals = 2): string {
  if (isNaN(num)) return "0"
  const parts = num.toFixed(decimals).split(".")
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",")
  return parts.join(".")
}

/**
 * 手机号脱敏
 * @param phone 手机号
 */
export function maskPhone(phone: string): string {
  if (!phone || phone.length !== 11) return phone
  return phone.replace(/(\d{3})\d{4}(\d{4})/, "$1****$2")
}

/**
 * 身份证脱敏
 * @param idCard 身份证号
 */
export function maskIdCard(idCard: string): string {
  if (!idCard || idCard.length < 15) return idCard
  return idCard.replace(/(\d{6})\d+(\d{4})/, "$1********$2")
}

/**
 * 获取 URL 参数
 * @param name 参数名
 * @param url URL 字符串(可选,默认当前页面)
 */
export function getUrlParam(name: string, url?: string): string | null {
  const targetUrl = url || (typeof window !== "undefined" ? window.location.href : "")
  const reg = new RegExp(`[?&]${name}=([^&#]*)`, "i")
  const match = targetUrl.match(reg)
  return match ? decodeURIComponent(match[1]) : null
}

/**
 * 对象转 URL 参数
 * @param params 参数对象
 */
export function objectToQuery(params: Record<string, any>): string {
  return Object.entries(params)
    .filter(([_, value]) => value !== undefined && value !== null)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join("&")
}

/**
 * 存储数据(支持过期时间)
 * @param key 键名
 * @param value 值
 * @param expires 过期时间(秒)
 */
export function setStorage(key: string, value: any, expires?: number): void {
  const data = {
    value,
    expires: expires ? Date.now() + expires * 1000 : null
  }
  try {
    Taro.setStorageSync(key, JSON.stringify(data))
  } catch (e) {
    console.error("[Storage] setStorage failed:", e)
  }
}

/**
 * 获取存储数据
 * @param key 键名
 */
export function getStorage<T = any>(key: string): T | null {
  try {
    const dataStr = Taro.getStorageSync(key)
    if (!dataStr) return null

    const data = JSON.parse(dataStr)
    if (data.expires && Date.now() > data.expires) {
      Taro.removeStorageSync(key)
      return null
    }

    return data.value
  } catch (e) {
    console.error("[Storage] getStorage failed:", e)
    return null
  }
}

/**
 * 移除存储数据
 * @param key 键名
 */
export function removeStorage(key: string): void {
  try {
    Taro.removeStorageSync(key)
  } catch (e) {
    console.error("[Storage] removeStorage failed:", e)
  }
}

/**
 * 清空所有存储
 */
export function clearStorage(): void {
  try {
    Taro.clearStorageSync()
  } catch (e) {
    console.error("[Storage] clearStorage failed:", e)
  }
}

/**
 * 复制到剪贴板
 * @param text 要复制的文本
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await Taro.setClipboardData({ data: text })
    Taro.showToast({ title: "复制成功", icon: "success" })
    return true
  } catch (e) {
    console.error("[Clipboard] copy failed:", e)
    Taro.showToast({ title: "复制失败", icon: "none" })
    return false
  }
}

/**
 * 延迟执行
 * @param ms 延迟时间(毫秒)
 */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * 获取文件扩展名
 * @param filename 文件名
 */
export function getFileExtension(filename: string): string {
  const match = filename.match(/\.([^.]+)$/)
  return match ? match[1].toLowerCase() : ""
}

/**
 * 文件大小格式化
 * @param bytes 字节数
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B"
  const k = 1024
  const sizes = ["B", "KB", "MB", "GB", "TB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`
}

/**
 * 数组去重
 * @param arr 数组
 * @param key 对象数组的去重键(可选)
 */
export function unique<T>(arr: T[], key?: keyof T): T[] {
  if (!key) {
    return Array.from(new Set(arr))
  }
  const seen = new Set()
  return arr.filter(item => {
    const k = item[key]
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}

/**
 * 数组分组
 * @param arr 数组
 * @param key 分组键
 */
export function groupBy<T>(arr: T[], key: keyof T): Record<string, T[]> {
  return arr.reduce(
    (result, item) => {
      const k = String(item[key])
      if (!result[k]) result[k] = []
      result[k].push(item)
      return result
    },
    {} as Record<string, T[]>
  )
}

/**
 * 随机数
 * @param min 最小值
 * @param max 最大值
 */
export function random(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

/**
 * 是否为空值
 */
export function isEmpty(value: any): boolean {
  if (value === null || value === undefined) return true
  if (typeof value === "string" && value.trim() === "") return true
  if (Array.isArray(value) && value.length === 0) return true
  if (typeof value === "object" && Object.keys(value).length === 0) return true
  return false
}
