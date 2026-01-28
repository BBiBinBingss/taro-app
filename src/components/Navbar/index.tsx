/*
 * @Author: bbibinbings
 * @Date: 2025-12-25 11:42:52
 * @LastEditors: bbibinbings
 * @LastEditTime: 2026-01-28 09:50:16
 * @FilePath: /taro-app/src/components/Navbar/index.tsx
 * @Description:
 */

import { useMemo, useState } from "react"
import { View, Text } from "@tarojs/components"
import Taro, { usePageScroll } from "@tarojs/taro"
import type { NavbarProps } from "./types"
import "./index.scss"

/** 内容区高度（不含状态栏），与小程序原生导航条常见高度一致 */
const DEFAULT_BAR_HEIGHT_PX = 44

export default function Navbar(props: NavbarProps) {
  const {
    title,
    titleAlign = "center",
    fixed,
    placeholder,
    safeAreaInsetTop,
    leftArrow,
    onClickLeft,
    hideLeftArrowWhenNoBack = true,
    backUrl,
    backMode = "redirectTo",
    backDelta = 1,
    rightText,
    right,
    onClickRight,
    backgroundColor = "transparent",
    color = "#000",
    changeOnScroll = true,
    scrollThreshold = 10,
    scrolledBackgroundColor = "#ffffff",
    scrolledColor = "#000000"
  } = props

  /** 是否已滚动过阈值（用于切换背景/文字颜色） */
  const [isScrolled, setIsScrolled] = useState(false)

  /** 是否为 H5/Web 环境（用于兼容页面栈/状态栏逻辑） */
  const isWeb = useMemo(() => {
    try {
      return Taro.getEnv?.() === Taro.ENV_TYPE.WEB
    } catch {
      return false
    }
  }, [])

  /**
   * 监听页面滚动：仅在 changeOnScroll 开启时生效。
   * 通过“是否超过阈值”计算 next，避免重复 setState 造成无意义渲染。
   */
  usePageScroll(res => {
    if (!changeOnScroll) return
    const next = (res?.scrollTop ?? 0) > scrollThreshold
    setIsScrolled(prev => (prev === next ? prev : next))
  })

  /**
   * 状态栏高度：safeAreaInsetTop=true 时读取系统信息。
   * 读取失败时兜底为 0，避免运行时异常影响页面。
   */
  const statusBarHeight = useMemo(() => {
    if (!safeAreaInsetTop) return 0
    // H5 没有“状态栏”概念，强制为 0，避免出现多余顶部留白
    if (isWeb) return 0
    try {
      return Taro.getSystemInfoSync()?.statusBarHeight ?? 0
    } catch {
      return 0
    }
  }, [isWeb, safeAreaInsetTop])

  /** 导航总高度 = 状态栏高度 + 内容区高度 */
  const totalHeight = statusBarHeight + DEFAULT_BAR_HEIGHT_PX

  /** 根据滚动状态选择最终的背景/文字颜色 */
  const resolvedBg = isScrolled ? scrolledBackgroundColor : backgroundColor
  const resolvedColor = isScrolled ? scrolledColor : color

  /** 右侧是否有可展示内容（决定是否绑定点击事件） */
  const showRight = Boolean(right) || Boolean(rightText)

  // 左侧是否展示（决定是否渲染返回箭头）
  const showLeft = showLeftArrow

  /**
   * 是否存在“上一页可返回”。
   * 小程序端通常用页面栈长度判断；在无法获取时兜底为 false。
   */
  const canGoBack = useMemo(() => {
    // H5 环境没有小程序页面栈，用浏览器 history 兜底
    if (isWeb) {
      try {
        return typeof window !== "undefined" && window.history.length > 1
      } catch {
        return false
      }
    }
    try {
      const pages = Taro.getCurrentPages?.() ?? []
      return Array.isArray(pages) && pages.length > 1
    } catch {
      return false
    }
  }, [isWeb])

  /**
   * 是否展示左侧返回箭头：
   * - leftArrow=true 才考虑展示
   * - hideLeftArrowWhenNoBack=true 时：无历史且无 backUrl 则隐藏
   */
  const showLeftArrow = Boolean(leftArrow) && (!hideLeftArrowWhenNoBack || canGoBack || Boolean(backUrl))

  /**
   * 左侧点击：优先走外部 onClickLeft；否则默认返回上一页。
   * 注意：只有 showLeftArrow=true 时才会绑定点击。
   */
  const handleLeftClick = () => {
    if (onClickLeft) return onClickLeft()

    // H5：优先使用浏览器后退，行为更贴合 Web
    if (isWeb) {
      try {
        if (typeof window !== "undefined" && window.history.length > 1) {
          window.history.back()
          return
        }
      } catch {
        // ignore
      }
    }

    // 1) 有历史：正常返回
    if (canGoBack) {
      try {
        return Taro.navigateBack({ delta: backDelta })
      } catch {
        // ignore
      }
    }

    // 2) 无历史：有 backUrl 则按 backMode 兜底跳转
    if (backUrl) {
      try {
        if (backMode === "switchTab") return Taro.switchTab({ url: backUrl })
        if (backMode === "reLaunch") return Taro.reLaunch({ url: backUrl })
        if (backMode === "navigateTo") return Taro.navigateTo({ url: backUrl })
        return Taro.redirectTo({ url: backUrl })
      } catch {
        // ignore
      }
    }
  }

  return (
    <View className="navbar">
      {fixed && placeholder ? <View className="navbar__placeholder" style={{ height: `${totalHeight}px` }} /> : null}

      <View
        className={`navbar__inner navbar__inner--${titleAlign} ${fixed ? "navbar__inner--fixed" : ""}`}
        style={{
          height: `${totalHeight}px`,
          paddingTop: `${statusBarHeight}px`,
          backgroundColor: resolvedBg,
          color: resolvedColor
        }}
      >
        {/* 左侧区域：返回箭头或自定义内容（保持与右侧对称的结构） */}
        {showLeft ? (
          <View
            className="navbar__left"
            style={{ height: `${DEFAULT_BAR_HEIGHT_PX}px`, top: `${statusBarHeight}px` }}
            onClick={handleLeftClick}
          >
            <Text className="navbar__leftArrow">{"←"}</Text>
          </View>
        ) : null}

        {/* 中间标题区域：支持居中或左对齐，由 class `navbar__inner--center/left` 控制 */}
        {title ? (
          <View
            className="at-nav-bar__title"
            style={{ height: `${DEFAULT_BAR_HEIGHT_PX}px`, lineHeight: `${DEFAULT_BAR_HEIGHT_PX}px`, color: resolvedColor }}
          >
            <Text className="navbar__titleText">{title}</Text>
          </View>
        ) : null}

        {showRight ? (
          <View
            className="navbar__right"
            style={{ height: `${DEFAULT_BAR_HEIGHT_PX}px`, top: `${statusBarHeight}px` }}
            onClick={onClickRight}
          >
            {right ? right : rightText ? <Text className="navbar__rightText">{rightText}</Text> : null}
          </View>
        ) : null}
      </View>
    </View>
  )
}
