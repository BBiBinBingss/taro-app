/*
 * @Author: bbibinbings
 * @Date: 2025-12-25 11:42:52
 * @LastEditors: bbibinbings
 * @LastEditTime: 2026-04-01
 * @FilePath: /taro-app/src/components/Navbar/index.tsx
 * @Description: 多端导航栏组件（H5 / 小程序）
 *
 * 设计目标：
 * - 兼容 H5 与小程序的顶部安全区
 * - 支持固定定位、透明态、滚动态切换
 * - 返回逻辑在不同端都具备兜底能力
 */

import { Text, View } from "@tarojs/components"
import Taro, { useDidShow, usePageScroll } from "@tarojs/taro"
import { memo, useCallback, useEffect, useMemo, useState } from "react"
import ArrowLeft from "@taroify/icons/ArrowLeft"
import type { NavbarProps } from "./types"
import "./index.scss"

const DEFAULT_COLOR = "#1F1F1F"
const DEFAULT_BACKGROUND = "#ffffff"
const DEFAULT_SCROLL_COLOR = "#1F1F1F"
const DEFAULT_SCROLL_BACKGROUND = "#ffffff"
const DEFAULT_CAPSULE_WIDTH = "120rpx"
const DEFAULT_NAVBAR_HEIGHT = "88rpx"
const DEFAULT_WINDOW_WIDTH = 375
const RPX_RATIO = 750
const BACK_ICON_SIZE = 20
const DEFAULT_Z_INDEX = 1000
const DEFAULT_SCROLL_OFFSET = 8
const DEFAULT_BACK_TEXT = ""
const DEFAULT_BACK_GAP = "36rpx"

const IS_H5 = Taro.getEnv() === Taro.ENV_TYPE.WEB

type NavbarMetrics = {
  safeAreaTopRpx?: string
  capsuleWidthRpx?: string
  navbarHeightRpx?: string
}

/**
 * 将像素值转换为 `rpx`。
 *
 * 小程序原生 API 返回的大多是 px，组件内部统一换算成 `rpx`
 * 方便和现有样式体系保持一致。
 */
const pxToRpx = (px: number, windowWidth: number): number => {
  return (px * RPX_RATIO) / windowWidth
}

/**
 * 获取当前可用视口宽度。
 *
 * 这里主要给 H5 使用，用来把运行时的 `rpx` 换算成浏览器可识别的 `px`。
 */
const getViewportWidth = (): number => {
  if (typeof window !== "undefined" && window.innerWidth) {
    return window.innerWidth
  }

  try {
    const info = Taro.getSystemInfoSync()
    return info.windowWidth || info.screenWidth || DEFAULT_WINDOW_WIDTH
  } catch {
    return DEFAULT_WINDOW_WIDTH
  }
}

/** H5 下将运行时 rpx 转成 px，避免浏览器无法识别。 */
const convertRuntimeRpxToPx = (value: string): string => {
  const matched = value.trim().match(/^(-?\d+(\.\d+)?)rpx$/)
  if (!matched) return value

  const numericValue = Number(matched[1])
  const viewportWidth = getViewportWidth()
  const pxValue = (numericValue * viewportWidth) / RPX_RATIO
  return `${pxValue}px`
}

/**
 * 规范化内联尺寸值。
 *
 * 用途：
 * - 兼容传入的 `rpx/px/%/calc(...)`
 * - 对纯数字字符串自动补 `px`
 */
const normalizeInlineUnitValue = (value?: string | null): string => {
  if (!value) return ""

  const trimmedValue = String(value).trim()
  if (!trimmedValue) return ""
  if (/^(calc|var|min|max|clamp)\(/.test(trimmedValue)) return trimmedValue
  if (/^-?\d+(\.\d+)?rpx$/.test(trimmedValue)) {
    return IS_H5 ? convertRuntimeRpxToPx(trimmedValue) : trimmedValue
  }
  if (/^-?\d+(\.\d+)?(px|em|rem|vh|vw|%)$/.test(trimmedValue)) return trimmedValue
  if (/^-?\d+(\.\d+)?$/.test(trimmedValue)) return `${trimmedValue}px`
  return trimmedValue
}

/**
 * 获取微信小程序导航栏尺寸信息。
 *
 * 说明：
 * - 仅在微信小程序环境下有效
 * - 会尽量对齐胶囊按钮区域，提升真机视觉一致性
 */
const getMpNavbarMetrics = (): NavbarMetrics | null => {
  try {
    if (Taro.getEnv() !== Taro.ENV_TYPE.WEAPP) return null

    const info = Taro.getSystemInfoSync()
    const statusBarHeightPx = info?.statusBarHeight
    const windowWidth = info.windowWidth || info.screenWidth || DEFAULT_WINDOW_WIDTH

    const metrics: NavbarMetrics = {}

    if (typeof statusBarHeightPx === "number") {
      metrics.safeAreaTopRpx = `${pxToRpx(statusBarHeightPx, windowWidth)}rpx`
    }

    const rect = typeof Taro.getMenuButtonBoundingClientRect === "function" ? Taro.getMenuButtonBoundingClientRect() : null
    if (rect && rect.width && rect.top != null && rect.height) {
      const rightGapPx = windowWidth - rect.right
      const capsuleWidthPx = rect.width + rightGapPx * 2
      metrics.capsuleWidthRpx = `${pxToRpx(capsuleWidthPx, windowWidth)}rpx`

      if (typeof statusBarHeightPx === "number") {
        const navbarHeightPx = rect.height + (rect.top - statusBarHeightPx) * 2
        if (navbarHeightPx > 0) {
          metrics.navbarHeightRpx = `${pxToRpx(navbarHeightPx, windowWidth)}rpx`
        }
      }
    }

    return metrics
  } catch (error) {
    console.warn("[Navbar] getMpNavbarMetrics failed:", error)
    return null
  }
}

/** 获取当前页面栈长度。 */
const getPageStackLength = (): number => {
  try {
    return Taro.getCurrentPages?.()?.length ?? 0
  } catch (error) {
    console.warn("[Navbar] getCurrentPages failed:", error)
    return 0
  }
}

/** 获取 H5 历史栈长度。 */
const getH5HistoryLength = (): number => {
  if (typeof window === "undefined") return 0
  return window.history?.length || 0
}

/**
 * 判断当前是否应该显示默认返回按钮。
 *
 * 规则：
 * - 显式关闭 `showBack` 时直接隐藏
 * - H5 可额外通过 `h5ShowBack` 控制显示
 * - 开启 `autoHideBack` 时，会根据页面栈自动判断
 */
const resolveCanGoBack = ({
  showBack,
  h5ShowBack,
  autoHideBack,
  backPath,
  onBack
}: Pick<NavbarProps, "showBack" | "h5ShowBack" | "autoHideBack" | "backPath" | "onBack">) => {
  if (!showBack) return false
  if (IS_H5 && h5ShowBack === false) return false
  if (!autoHideBack) return true
  if (backPath || onBack) return true
  return getPageStackLength() > 1 || getH5HistoryLength() > 1
}

/** 渲染返回文案区域。 */
const renderBackText = (backText: NavbarProps["backText"]) => {
  if (backText == null || backText === "") return null

  if (typeof backText === "string" || typeof backText === "number") {
    return <Text className="navbar__back-text">{backText}</Text>
  }

  return <View className="navbar__back-custom-text">{backText}</View>
}

function Navbar(props: NavbarProps) {
  const {
    title = "",
    fixed = false,
    color = DEFAULT_COLOR,
    background = DEFAULT_BACKGROUND,
    transparent = false,
    enableScrollTransition,
    scrollOffset = DEFAULT_SCROLL_OFFSET,
    scrollBackground = DEFAULT_SCROLL_BACKGROUND,
    scrollColor = DEFAULT_SCROLL_COLOR,
    showBack = true,
    h5ShowBack = true,
    autoHideBack = true,
    backPath,
    fallbackBackPath,
    onBack,
    backText = DEFAULT_BACK_TEXT,
    backIcon,
    backContent,
    backGap = DEFAULT_BACK_GAP,
    left,
    right,
    children,
    capsuleWidth: capsuleWidthProp = DEFAULT_CAPSULE_WIDTH,
    className = "",
    style,
    placeholder = true,
    safeArea,
    useSystemSafeArea = true,
    showBorder = false,
    borderColor,
    zIndex = DEFAULT_Z_INDEX
  } = props

  const safeAreaEnabled = safeArea ?? useSystemSafeArea ?? true
  const scrollTransitionEnabled = enableScrollTransition ?? transparent

  const [metrics, setMetrics] = useState<NavbarMetrics>({})
  const [canGoBack, setCanGoBack] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  /** 刷新返回按钮可见状态。 */
  const refreshCanGoBack = useCallback(() => {
    setCanGoBack(
      resolveCanGoBack({
        showBack,
        h5ShowBack,
        autoHideBack,
        backPath,
        onBack
      })
    )
  }, [showBack, h5ShowBack, autoHideBack, backPath, onBack])

  /**
   * 处理默认返回行为。
   *
   * 优先级：
   * 1. 自定义 `onBack`
   * 2. 指定 `backPath`
   * 3. `navigateBack`
   * 4. `fallbackBackPath` 兜底跳转
   */
  const handleBack = useCallback(async () => {
    if (typeof onBack === "function") {
      await onBack()
      return
    }

    if (backPath) {
      try {
        await Taro.navigateTo({ url: backPath })
        return
      } catch (error) {
        console.warn("[Navbar] navigateTo failed, fallback to stack/back logic:", error)
      }
    }

    const canNavigateBack = getPageStackLength() > 1 || getH5HistoryLength() > 1

    if (canNavigateBack) {
      try {
        await Taro.navigateBack({ delta: 1 })
        return
      } catch (error) {
        console.warn("[Navbar] navigateBack failed:", error)
      }
    }

    if (fallbackBackPath) {
      try {
        await Taro.reLaunch({ url: fallbackBackPath })
        return
      } catch (error) {
        console.error("[Navbar] reLaunch failed:", error)
      }
    }

    try {
      await Taro.navigateBack({ delta: 1 })
    } catch (error) {
      console.warn("[Navbar] final navigateBack failed:", error)
    }
  }, [onBack, backPath, fallbackBackPath])

  useEffect(() => {
    if (!safeAreaEnabled) return

    const mpMetrics = getMpNavbarMetrics()
    if (mpMetrics) {
      setMetrics(mpMetrics)
      return
    }

    if (Taro.getEnv() === Taro.ENV_TYPE.WEAPP) {
      Taro.getSystemInfo({
        success: info => {
          if (info?.statusBarHeight == null) return

          const windowWidth = info.windowWidth || info.screenWidth || DEFAULT_WINDOW_WIDTH
          const safeAreaTopRpx = `${pxToRpx(info.statusBarHeight, windowWidth)}rpx`
          setMetrics(prev => ({ ...prev, safeAreaTopRpx }))
        }
      })
    }
  }, [safeAreaEnabled])

  useEffect(() => {
    refreshCanGoBack()
  }, [refreshCanGoBack])

  useDidShow(() => {
    refreshCanGoBack()
  })

  useEffect(() => {
    if (!scrollTransitionEnabled) {
      setIsScrolled(false)
    }
  }, [scrollTransitionEnabled])

  usePageScroll(
    useCallback(
      ({ scrollTop }) => {
        if (!scrollTransitionEnabled) return
        const nextScrolled = scrollTop > scrollOffset
        setIsScrolled(prev => (prev === nextScrolled ? prev : nextScrolled))
      },
      [scrollTransitionEnabled, scrollOffset]
    )
  )

  const capsuleWidth = useMemo(
    () => normalizeInlineUnitValue(metrics.capsuleWidthRpx || capsuleWidthProp) || capsuleWidthProp,
    [metrics.capsuleWidthRpx, capsuleWidthProp]
  )

  const navbarHeight = useMemo(
    () => normalizeInlineUnitValue(metrics.navbarHeightRpx || DEFAULT_NAVBAR_HEIGHT) || DEFAULT_NAVBAR_HEIGHT,
    [metrics.navbarHeightRpx]
  )

  const currentColor = isScrolled ? scrollColor : color
  const currentBackground = isScrolled ? scrollBackground : transparent ? "transparent" : background

  const rootStyle = useMemo(() => {
    const safeAreaTop = safeAreaEnabled ? normalizeInlineUnitValue(metrics.safeAreaTopRpx || "") || "" : "0px"

    const cssVars: Record<string, string> = {
      "--capsule-width": capsuleWidth,
      "--navbar-height": navbarHeight,
      "--navbar-total-height": `calc(${navbarHeight} + var(--safe-area-top, 0px))`,
      "--navbar-back-gap": normalizeInlineUnitValue(backGap) || backGap,
      "--safe-area-top": safeAreaTop
    }

    if (safeAreaEnabled && !cssVars["--safe-area-top"]) {
      delete cssVars["--safe-area-top"]
    }

    if (borderColor) {
      cssVars["--navbar-border-color"] = borderColor
    }

    return {
      ...cssVars
    }
  }, [capsuleWidth, navbarHeight, backGap, safeAreaEnabled, metrics.safeAreaTopRpx, borderColor])

  const innerStyle = useMemo(
    () => ({
      ...style,
      background: currentBackground,
      backgroundColor: currentBackground,
      color: currentColor,
      ...(fixed ? { zIndex } : null)
    }),
    [style, currentBackground, currentColor, fixed, zIndex]
  )

  const navbarClassName = useMemo(() => {
    const classes = ["navbar"]
    if (showBorder) classes.push("navbar--border")
    if (transparent) classes.push("navbar--transparent")
    if (isScrolled) classes.push("navbar--scrolled")
    if (className) classes.push(className)
    return classes.join(" ")
  }, [showBorder, transparent, isScrolled, className])

  const innerClassName = useMemo(() => {
    const classes = ["navbar__inner"]
    if (fixed) classes.push("navbar__inner--fixed")
    return classes.join(" ")
  }, [fixed])

  const leftPlaceholderStyle = useMemo(() => ({ width: "0px" }), [])
  const rightPlaceholderStyle = useMemo(() => ({ width: IS_H5 ? "0px" : capsuleWidth }), [capsuleWidth])

  const titleStyle = useMemo(() => ({ color: currentColor }), [currentColor])

  const shouldShowBack = !left && canGoBack

  const defaultBackContent = useMemo(
    () =>
      backContent ?? (
        <View className="navbar__back">
          {backIcon ?? <ArrowLeft size={BACK_ICON_SIZE} color={currentColor} />}
          {renderBackText(backText)}
        </View>
      ),
    [backContent, backIcon, currentColor, backText]
  )

  return (
    <View className={navbarClassName} style={rootStyle}>
      {fixed && placeholder ? <View className="navbar__placeholder" /> : null}

      <View className={innerClassName} style={innerStyle}>
        <View className="navbar__safe" />

        <View className="navbar__content">
          <View
            className="navbar__left"
            onClick={shouldShowBack ? handleBack : undefined}
            hoverClass={shouldShowBack ? "navbar__left--hover" : "none"}
          >
            {left ?? (shouldShowBack ? defaultBackContent : <View style={leftPlaceholderStyle} />)}
          </View>

          <View className="navbar__title" style={titleStyle}>
            {typeof title === "string" || typeof title === "number" ? <Text className="navbar__title-text">{title}</Text> : title}
          </View>

          <View className="navbar__right">{right ?? children ?? <View style={rightPlaceholderStyle} />}</View>
        </View>
      </View>
    </View>
  )
}

export default memo(Navbar)
