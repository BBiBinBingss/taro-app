/*
 * @Author: bbibinbings
 * @Date: 2025-12-12 16:40:33
 * @LastEditors: bbibinbings
 * @LastEditTime: 2025-12-25 11:18:36
 * @FilePath: /taro-app/src/pages/index/index.config.ts
 * @Description:
 */
export const routeMeta = {
  auth: "public" as const
}

export default definePageConfig({
  navigationBarTitleText: "首页",
  navigationStyle: "custom"
})
