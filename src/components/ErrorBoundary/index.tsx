/*
 * @Author: bbibinbings
 * @Date: 2026-02-04
 * @LastEditors: bbibinbings
 * @LastEditTime: 2026-02-04 00:00:00
 * @FilePath: /taro-app/src/components/ErrorBoundary/index.tsx
 * @Description: 错误边界组件
 */

import React, { Component } from "react"
import { View, Text } from "@tarojs/components"
import { Button } from "@taroify/core"
import Taro from "@tarojs/taro"
import type { ErrorBoundaryProps, ErrorBoundaryState } from "@/types"
import "./index.scss"

/**
 * React 错误边界组件
 * 捕获子组件树中的 JavaScript 错误,记录错误并展示降级 UI
 */
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: 0
    }
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error
    }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error("[ErrorBoundary] 捕获到错误:", error, errorInfo)

    // 调用自定义错误回调
    this.props.onError?.(error, {
      componentStack: errorInfo.componentStack || null
    })

    // 可以在这里上报错误到监控平台
    // reportError(error, errorInfo)
  }

  /**
   * 重置错误状态
   */
  resetError = (): void => {
    this.setState({
      hasError: false,
      error: null
    })
  }

  /**
   * 返回首页
   */
  goHome = (): void => {
    this.resetError()
    Taro.reLaunch({ url: "/pages/index/index" })
  }

  /**
   * 刷新页面
   */
  reload = (): void => {
    this.resetError()
    // 小程序环境需要使用 redirectTo 重新加载当前页
    const pages = Taro.getCurrentPages()
    const currentPage = pages[pages.length - 1]
    if (currentPage) {
      Taro.redirectTo({ url: `/${currentPage.route}` })
    }
  }

  render() {
    if (this.state.hasError && this.state.error) {
      // 如果提供了自定义降级 UI
      if (this.props.fallback) {
        return this.props.fallback(this.state.error, this.resetError)
      }

      // 默认错误 UI
      return (
        <View className="error-boundary">
          <View className="error-boundary__container">
            <Text className="error-boundary__icon">⚠️</Text>
            <Text className="error-boundary__title">页面出错了</Text>
            <Text className="error-boundary__message">{this.state.error.message || "未知错误"}</Text>

            {process.env.NODE_ENV === "development" && (
              <View className="error-boundary__stack">
                <Text className="error-boundary__stack-title">错误堆栈:</Text>
                <Text className="error-boundary__stack-content">{this.state.error.stack}</Text>
              </View>
            )}

            <View className="error-boundary__actions">
              <Button color="primary" onClick={this.reload}>
                刷新页面
              </Button>
              <Button variant="outlined" onClick={this.goHome}>
                返回首页
              </Button>
            </View>
          </View>
        </View>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
