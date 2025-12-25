/*
 * @Author: bbibinbings
 * @Date: 2025-12-12 16:40:33
 * @LastEditors: bbibinbings
 * @LastEditTime: 2025-12-25 15:12:36
 * @FilePath: /taro-app/src/pages/index/index.tsx
 * @Description:
 */
import { useMemo, useState } from "react"
import { View, Text, Button } from "@tarojs/components"
import Taro, { useLoad } from "@tarojs/taro"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { counterActions } from "@/store"
import Navbar from "@/components/Navbar"

import "./index.scss"

export default function Index() {
  const dispatch = useAppDispatch()
  const count = useAppSelector(s => s.counter.value)
  const [titleAlign, setTitleAlign] = useState<"center" | "left">("center")

  const demoLines = useMemo(() => {
    return Array.from({ length: 40 }).map((_, i) => `第 ${i + 1} 行：向下滑动查看导航栏变色`)
  }, [])

  useLoad(() => {
    console.log("Page loaded.")
  })

  return (
    <View className="index">
      <Navbar
        fixed
        placeholder
        safeAreaInsetTop
        title="首页"
        titleAlign={titleAlign}
        leftArrow
        backgroundColor="#000000"
        color="#ffffff"
        onClickLeft={() => {
          Taro.showToast({ title: "点击了返回", icon: "none" })
        }}
        onClickRight={() => {
          Taro.navigateTo({ url: "/pages/subpackages/login/login/index" })
        }}
      />

      <View className="index__panel">
        <Text className="index__text">Redux count: {count}</Text>

        <View className="index__row">
          <Button className="index__btn" onClick={() => dispatch(counterActions.decrement())}>
            -1
          </Button>
          <Button className="index__btn" onClick={() => dispatch(counterActions.increment())}>
            +1
          </Button>
        </View>

        <View className="index__row">
          <Button className="index__btn" onClick={() => setTitleAlign(prev => (prev === "center" ? "left" : "center"))}>
            标题对齐：{titleAlign === "center" ? "居中" : "靠左"}
          </Button>
        </View>
      </View>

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
