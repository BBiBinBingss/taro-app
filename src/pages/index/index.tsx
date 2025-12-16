/*
 * @Author: bbibinbings
 * @Date: 2025-12-12 16:40:33
 * @LastEditors: bbibinbings
 * @LastEditTime: 2025-12-16 10:30:32
 * @FilePath: /taro-app/src/pages/index/index.tsx
 * @Description:
 */
import { View, Text } from "@tarojs/components"
import { useLoad } from "@tarojs/taro"
import { text } from "@utils/index"
import "./index.scss"

export default function Index() {
  useLoad(() => {
    console.log("Page loaded.")
  })

  return (
    <View className="index">
      <Text>Hello world!123123 {text()}</Text>
    </View>
  )
}
