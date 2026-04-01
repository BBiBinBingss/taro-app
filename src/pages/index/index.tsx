/*
 * @Author: bbibinbings
 * @Date: 2025-12-12 16:40:33
 * @LastEditors: bbibinbings
 * @LastEditTime: 2026-02-05 15:52:57
 * @FilePath: /taro-app/src/pages/index/index.tsx
 * @Description: 首页示例
 */
import { useMemo } from "react"
import { View, Text } from "@tarojs/components"
import { useLoad } from "@tarojs/taro"
import { Button, Flex, Avatar, TextEllipsis } from "@taroify/core"
import { useStore } from "@/store"
import type { CounterStore } from "@/store/modules/counter"
import { useToggle } from "@/hooks/useToggle"
import { useCountdown } from "@/hooks/useCountdown"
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
  const count = useStore<CounterStore, number>("counter", state => state.value)
  const {
    increment,
    decrement,
    reset: resetCounter
  } = useStore<CounterStore, Pick<CounterStore, "increment" | "decrement" | "reset">>(
    "counter",
    state => ({
      increment: state.increment,
      decrement: state.decrement,
      reset: state.reset
    }),
    { shallow: true }
  )

  // 切换状态
  const { state: showDetails, toggle: toggleDetails } = useToggle(false)

  // 倒计时
  const { seconds, isRunning, start, pause, reset } = useCountdown(60, {
    onEnd: () => console.log("倒计时结束")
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
        {/* Zustand 示例 */}
        <Card title="Zustand 状态管理" extra="Zustand">
          <View className="index__section">
            <Text className="index__text">当前计数: {count}</Text>
            <View className="index__row">
              <Button size="small" color="primary" onClick={decrement}>
                -1
              </Button>
              <Button size="small" color="primary" onClick={increment}>
                +1
              </Button>
              <Button size="small" onClick={resetCounter}>
                重置
              </Button>
            </View>
          </View>
        </Card>
        <Flex>
          <Flex.Item span={8}>span: 8</Flex.Item>
          <Flex.Item span={8}>span: 8</Flex.Item>
          <Flex.Item span={8}>span: 8</Flex.Item>
        </Flex>
        <Avatar style={{ background: "green" }}>N</Avatar>
        <TextEllipsis
          content="似水流年是一个人所有的一切，只有这个东西，才真正归你所有。其余的一切，都是片刻的欢娱和不幸，转眼间就已跑到那似水流年里去了。"
          expandText="展开"
          collapseText="收起"
        />
        <Flex>
          <Flex.Item span={4}>span: 4</Flex.Item>
          <Flex.Item span={10} offset={4}>
            offset: 4, span: 10
          </Flex.Item>
        </Flex>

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
