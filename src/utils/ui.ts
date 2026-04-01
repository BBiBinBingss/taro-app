/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: UI 交互反馈工具模块
 */

import Taro from "@tarojs/taro"

export interface ConfirmOptions {
  title?: string
  content: string
  confirmText?: string
  cancelText?: string
}

export function showSuccess(message: string, duration = 2000): void {
  try {
    Taro.showToast({ title: message, icon: "success", duration })
  } catch (error) {
    console.warn("[ui] showSuccess 调用失败:", error)
  }
}

export function showError(message: string, duration = 2000): void {
  try {
    Taro.showToast({ title: message, icon: "none", duration })
  } catch (error) {
    console.warn("[ui] showError 调用失败:", error)
  }
}

export function showLoading(title = "加载中..."): void {
  try {
    Taro.showLoading({ title, mask: true })
  } catch (error) {
    console.warn("[ui] showLoading 调用失败:", error)
  }
}

export function hideLoading(): void {
  try {
    Taro.hideLoading()
  } catch {
    // ignore
  }
}

export async function showConfirm(options: ConfirmOptions): Promise<boolean> {
  try {
    const result = await Taro.showModal({
      title: options.title || "提示",
      content: options.content,
      confirmText: options.confirmText || "确定",
      cancelText: options.cancelText || "取消"
    })

    return Boolean(result.confirm)
  } catch (error) {
    console.warn("[ui] showConfirm 调用失败:", error)
    return false
  }
}
