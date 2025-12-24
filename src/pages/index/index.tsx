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
import { useDispatch, useSelector } from "react-redux"

import "./index.scss"

export default function Index() {
  useLoad(() => {
    console.log("Page loaded.")
  })

  return <View className="index"></View>
}
