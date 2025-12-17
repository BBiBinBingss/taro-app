/*
 * @Author: bbibinbings
 * @Date: 2025-12-12 16:40:33
 * @LastEditors: bbibinbings
 * @LastEditTime: 2025-12-17 09:59:36
 * @FilePath: /taro-app/src/pages/index/index.tsx
 * @Description:
 */
import { View, Text, Button } from "@tarojs/components"
import { useLoad } from "@tarojs/taro"
import { useDispatch, useSelector } from "react-redux"
import { increment } from "@/store/actions/counter"
import "./index.scss"

export default function Index() {
  const dispatch = useDispatch()
  const counter = useSelector((state: any) => state.counter.num)

  useLoad(() => {
    console.log("Page loaded.")
  })

  return (
    <View className="index">
      <Text>Hello world!123123 </Text>

      <Text>计数：{counter}</Text>
      <Button onClick={() => dispatch(increment())}>加一</Button>
    </View>
  )
}
