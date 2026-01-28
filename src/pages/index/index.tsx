/*
 * @Author: bbibinbings
 * @Date: 2025-12-12 16:40:33
 * @LastEditors: bbibinbings
 * @LastEditTime: 2026-01-28 09:49:37
 * @FilePath: /taro-app/src/pages/index/index.tsx
 * @Description:
 */
import { useMemo, useState } from "react"
import { View, Text } from "@tarojs/components"
import { useLoad } from "@tarojs/taro"
import { AtButton } from "taro-ui"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { counterActions } from "@/store"

import "./index.scss"

export default function Index() {
  // Redux 分发函数（通过 hooks 连接 store）
  const dispatch = useAppDispatch()
  // 从全局 state 读取计数器值
  const count = useAppSelector(s => s.counter.value)
  // 示例：控制导航标题对齐方式（传给 Navbar 的 titleAlign）
  const [titleAlign, setTitleAlign] = useState<"center" | "left">("center")

  const demoLines = useMemo(() => {
    return Array.from({ length: 40 }).map((_, i) => `第 ${i + 1} 行：向下滑动查看导航栏变色`)
  }, [])

  useLoad(() => {
    console.log("Page loaded.")
  })

  // 说明：此页面演示以下功能
  // - 从 Redux 读取/修改状态
  // - 切换标题对齐示例（可传给 Navbar 的 `titleAlign`）
  // - 下方长列表用于触发页面滚动以观察 Navbar 的随滚动样式切换（如果在页面中使用了 changeOnScroll）

  return (
    <View className="index">
      <View className="index__panel">
        {/* 当前 Redux 计数器值演示 */}
        <Text className="index__text">Redux count: {count}</Text>

        <View className="index__row">
          <AtButton className="index__btn" type="primary" onClick={() => dispatch(counterActions.decrement())}>
            -1
          </AtButton>
          <AtButton className="index__btn" type="primary" onClick={() => dispatch(counterActions.increment())}>
            +1
          </AtButton>
        </View>

        <View className="index__row">
          <AtButton
            className="index__btn"
            type="secondary"
            onClick={() => setTitleAlign(prev => (prev === "center" ? "left" : "center"))}
          >
            标题对齐：{titleAlign === "center" ? "居中" : "靠左"}
          </AtButton>
        </View>
      </View>

      {/* 长列表演示：向下滚动观察 Navbar 颜色切换（如果使用 changeOnScroll） */}
      <View className="index__scroll">
        {demoLines.map(line => (
          <Text key={line} className="index__line">
            {line}
          </Text>
        ))}
      </View>
    </View>
  )
}
