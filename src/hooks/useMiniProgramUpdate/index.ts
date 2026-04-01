/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: 小程序更新检查 Hook / 工具
 */

import Taro from "@tarojs/taro"
import { isMiniProgramEnv } from "@/utils/env"

export type { MiniProgramUpdateInfo, UseMiniProgramUpdateResult } from "./types"

let hasBoundUpdateManager = false

/**
 * 小程序端检查更新：有新版本时提示并应用更新。
 * 注意：只应在 App 启动时调用一次。
 */
export function checkMiniProgramUpdate(): void {
  if (!isMiniProgramEnv()) return
  if (typeof Taro.getUpdateManager !== "function") return
  if (hasBoundUpdateManager) return
  hasBoundUpdateManager = true

  const updateManager = Taro.getUpdateManager()

  updateManager.onCheckForUpdate(() => {
    // 这里无需处理，onUpdateReady/onUpdateFailed 会接管
  })

  updateManager.onUpdateReady(() => {
    Taro.showModal({
      title: "更新提示",
      content: "新版本已准备好，是否重启应用？",
      confirmText: "重启",
      cancelText: "暂不",
      success: res => {
        if (res.confirm) {
          updateManager.applyUpdate()
        }
      }
    })
  })

  updateManager.onUpdateFailed(() => {
    Taro.showModal({
      title: "更新失败",
      content: "新版本下载失败，请稍后重试。",
      showCancel: false
    })
  })
}
