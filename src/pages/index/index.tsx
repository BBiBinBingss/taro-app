/*
 * @Author: bbibinbings
 * @Date: 2025-12-12 16:40:33
 * @LastEditors: bbibinbings
 * @LastEditTime: 2025-12-24 11:14:43
 * @FilePath: /taro-app/src/pages/index/index.tsx
 * @Description:
 */
import { View, Text, Button } from "@tarojs/components"
import { useLoad } from "@tarojs/taro"

import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { counterActions } from "@/store"

import "./index.scss"

export default function Index() {
  const dispatch = useAppDispatch()
  const count = useAppSelector(s => s.counter.value)

  useLoad(() => {
    console.log("Page loaded.")
  })

  return (
    <View className="index">
      <Text>count: {count}</Text>

      <Button onClick={() => dispatch(counterActions.decrement())}>-1</Button>
      <Button onClick={() => dispatch(counterActions.increment())}>+1</Button>
    </View>
  )
}
