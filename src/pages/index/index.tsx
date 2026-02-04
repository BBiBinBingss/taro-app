/*
 * @Author: bbibinbings
 * @Date: 2025-12-12 16:40:33
 * @LastEditors: bbibinbings
 * @LastEditTime: 2026-02-04 00:00:00
 * @FilePath: /taro-app/src/pages/index/index.tsx
 * @Description: 首页示例
 */
import { useMemo } from "react"
import { View, Text } from "@tarojs/components"
import { useLoad } from "@tarojs/taro"
import { Button } from "@taroify/core"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { counterActions } from "@/store"
import { useRequest, useToggle, useCountdown } from "@/hooks"
import { getTodoList } from "@/api/demo"
import Navbar from "@/components/Navbar"

import "./index.scss"

// Fallback Card component using Cell pattern
const Card = ({ title, extra, children }: { title: string; extra?: string; children: React.ReactNode }) => (
  <View className="card">
    <View className="card__header">
      <Text className="card__title">{title}</Text>
      {extra && <Text className="card__extra">{extra}</Text>}
    </View>
    <View className="card__content">{children}</View>
  </View>
)

export default function Index() {
  // Redux
  const dispatch = useAppDispatch()
  const count = useAppSelector(s => s.counter.value)

  // 切换状态
  const { state: showDetails, toggle: toggleDetails } = useToggle(false)

  // 倒计时
  const { seconds, isRunning, start, pause, reset } = useCountdown(60, {
    onEnd: () => console.log("倒计时结束")
  })

  // 数据请求
  const {
    data: todos,
    loading,
    error,
    refresh
  } = useRequest(getTodoList, {
    manual: false,
    onSuccess: data => {
      console.log("请求成功:", data?.length)
    }
  })

  // 模拟长列表
  const demoLines = useMemo(() => {
    return Array.from({ length: 20 }).map((_, i) => `第 ${i + 1} 行内容`)
  }, [])

  useLoad(() => {
    console.log("[Index] 页面加载")
  })

  return (
    <View className="index">
      {/* 导航栏 */}
      <Navbar title="首页" fixed background="#ffffff" color="#333" />

      <View className="index__content">
        {/* Redux 示例 */}
        <Card title="Redux 状态管理" extra="Redux">
          <View className="index__section">
            <Text className="index__text">当前计数: {count}</Text>
            <View className="index__row">
              <Button size="small" color="primary" onClick={() => dispatch(counterActions.decrement())}>
                -1
              </Button>
              <Button size="small" color="primary" onClick={() => dispatch(counterActions.increment())}>
                +1
              </Button>
              <Button size="small" onClick={() => dispatch(counterActions.reset())}>
                重置
              </Button>
            </View>
          </View>
        </Card>

        {/* Hooks 示例 */}
        <Card title="自定义 Hooks" extra="Hooks">
          <View className="index__section">
            <Text className="index__label">状态切换:</Text>
            <View className="index__row">
              <Button size="small" color="primary" onClick={toggleDetails}>
                {showDetails ? "隐藏详情" : "显示详情"}
              </Button>
            </View>
            {showDetails && <Text className="index__desc">这是通过 useToggle 控制的内容</Text>}

            <Text className="index__label">倒计时: {seconds}秒</Text>
            <View className="index__row">
              <Button size="small" color="primary" onClick={start} disabled={isRunning}>
                开始
              </Button>
              <Button size="small" onClick={pause} disabled={!isRunning}>
                暂停
              </Button>
              <Button size="small" onClick={reset}>
                重置
              </Button>
            </View>
          </View>
        </Card>

        {/* 数据请求示例 */}
        <Card title="数据请求" extra="Request">
          <View className="index__section">
            {loading && <Text className="index__text">加载中...</Text>}
            {error && <Text className="index__error">请求失败</Text>}
            {todos && (
              <View>
                <Text className="index__text">Todo 总数: {todos.length}</Text>
                <Button size="small" color="primary" onClick={refresh}>
                  刷新
                </Button>
              </View>
            )}
          </View>
        </Card>

        {/* 滚动列表 */}
        <Card title="滚动列表" extra="Scroll">
          <View className="index__scroll">
            {demoLines.map((line, index) => (
              <Text key={index} className="index__line">
                {line}
              </Text>
            ))}
          </View>
        </Card>
      </View>
    </View>
  )
}
