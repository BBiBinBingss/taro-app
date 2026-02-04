/*
 * @Author: bbibinbings
 * @Date: 2025-12-25 11:42:52
 * @LastEditors: bbibinbings
 * @LastEditTime: 2026-02-04 00:00:00
 * @FilePath: /taro-app/src/components/Navbar/index.tsx
 * @Description: 优化的导航栏组件
 */

import { View, Text } from "@tarojs/components"
import { useEffect, useState, useMemo, useCallback, memo } from "react"
import Taro from "@tarojs/taro"
import { AtIcon } from "taro-ui"
import type { NavbarProps } from "@/types"
import "./index.scss"

// 常量定义
const DEFAULT_COLOR = "#333"
const DEFAULT_BACKGROUND = "transparent"
const DEFAULT_CAPSULE_WIDTH = "120rpx"
const DEFAULT_NAVBAR_HEIGHT = "88rpx"
const DEFAULT_WINDOW_WIDTH = 375
const RPX_RATIO = 750
const BACK_ICON_SIZE = 28

/**
 * 将 px 转换为 rpx
 */
const pxToRpx = (px: number, windowWidth: number): number => {
  return (px * RPX_RATIO) / windowWidth
}

/**
 * 获取系统状态栏高度(rpx)
 */
const getStatusBarHeight = (): Promise<string | null> => {
  return new Promise(resolve => {
    try {
      const info = Taro.getSystemInfoSync()
      if (info?.statusBarHeight != null) {
        const windowWidth = info.windowWidth || info.screenWidth || DEFAULT_WINDOW_WIDTH
        const safeRpx = pxToRpx(info.statusBarHeight, windowWidth)
        resolve(`${safeRpx}rpx`)
        return
      }
    } catch (e) {
      console.warn("[Navbar] getSystemInfoSync failed:", e)
    }

    // 异步兜底
    Taro.getSystemInfo({
      success: res => {
        if (res?.statusBarHeight != null) {
          const windowWidth = res.windowWidth || res.screenWidth || DEFAULT_WINDOW_WIDTH
          const safeRpx = pxToRpx(res.statusBarHeight, windowWidth)
          resolve(`${safeRpx}rpx`)
        } else {
          resolve(null)
        }
      },
      fail: err => {
        console.error("[Navbar] getSystemInfo failed:", err)
        resolve(null)
      }
    })
  })
}

function Navbar(props: NavbarProps) {
  const {
    title = "",
    fixed = false,
    color = DEFAULT_COLOR,
    background = DEFAULT_BACKGROUND,
    showBack = true,
    backPath,
    onBack,
    right,
    children,
    capsuleWidth = DEFAULT_CAPSULE_WIDTH,
    className = "",
    style,
    useSystemSafeArea = true
  } = props

  const [safeAreaTopRpx, setSafeAreaTopRpx] = useState<string | null>(null)

  // 处理返回操作
  const handleBack = useCallback(() => {
    if (typeof onBack === "function") {
      onBack()
      return
    }

    if (backPath) {
      try {
        Taro.navigateTo({ url: backPath })
      } catch (error) {
        console.warn("[Navbar] navigateTo failed, fallback to navigateBack:", error)
        Taro.navigateBack({ delta: 1 }).catch(err => {
          console.error("[Navbar] navigateBack failed:", err)
        })
      }
      return
    }

    Taro.navigateBack({ delta: 1 }).catch(err => {
      console.error("[Navbar] navigateBack failed:", err)
    })
  }, [onBack, backPath])

  // 获取系统状态栏高度
  useEffect(() => {
    if (!useSystemSafeArea) return

    let isMounted = true

    getStatusBarHeight().then(height => {
      if (isMounted && height) {
        setSafeAreaTopRpx(height)
      }
    })

    return () => {
      isMounted = false
    }
  }, [useSystemSafeArea])

  // 计算根元素样式
  const rootStyle = useMemo(() => {
    const cssVars: Record<string, string> = {
      "--capsule-width": capsuleWidth,
      "--navbar-height": DEFAULT_NAVBAR_HEIGHT
    }

    if (safeAreaTopRpx) {
      cssVars["--safe-area-top"] = safeAreaTopRpx
    }

    return {
      ...style,
      background,
      backgroundColor: background,
      ...cssVars
    }
  }, [style, background, capsuleWidth, safeAreaTopRpx])

  // 计算类名
  const navbarClassName = useMemo(() => {
    const classes = ["navbar"]
    if (fixed) classes.push("navbar--fixed")
    if (className) classes.push(className)
    return classes.join(" ")
  }, [fixed, className])

  // 计算占位元素样式
  const placeholderStyle = useMemo(() => ({ width: capsuleWidth }), [capsuleWidth])

  // 计算标题样式
  const titleStyle = useMemo(() => ({ color }), [color])

  return (
    <View className={navbarClassName} style={rootStyle}>
      {/* 左侧区域 */}
      <View
        className="navbar__left"
        onClick={showBack ? handleBack : undefined}
        hoverClass={showBack ? "navbar__left--hover" : "none"}
      >
        {showBack ? <AtIcon value="chevron-left" size={BACK_ICON_SIZE} color={color} /> : <View style={placeholderStyle} />}
      </View>

      {/* 标题区域 */}
      <View className="navbar__title" style={titleStyle}>
        <Text className="navbar__title-text">{title}</Text>
      </View>

      {/* 右侧区域 */}
      <View className="navbar__right">{right ?? children ?? <View style={placeholderStyle} />}</View>
    </View>
  )
}

export default memo(Navbar)
