/*
 * @Author: bbibinbings
 * @Date: 2025-12-25 10:32:07
 * @LastEditors: bbibinbings
 * @LastEditTime: 2025-12-25 10:33:54
 * @FilePath: /taro-app/config/proxy.ts
 * @Description:
 */
// H5 开发跨域代理（列表形式，可配置多条）
// 原理：开发环境让前端请求走相对路径（如 /api），由 devServer.proxy 转发到后端域名，从而规避浏览器跨域限制。
// 使用：在数组中追加一项即可，例如：{ prefix: "/admin", target: "https://test-api.xxx.com" }

export type H5ProxyItem = {
  /** 匹配的请求前缀，例如 /api、/admin */
  prefix: string
  /** 代理到的后端地址，例如 https://api.example.com */
  target: string
  /** 是否修改请求头 Host 为 target（默认 true） */
  changeOrigin?: boolean
  /** 是否校验证书（默认 false；自签名证书场景需为 false） */
  secure?: boolean
}

// 这里仅维护“列表”，真正的 devServer.proxy 对象在 `config/index.ts` 中由 reduce 生成。
export const h5ProxyList: H5ProxyItem[] = [
  {
    prefix: "/api",
    target: "https://api.example.com",
    changeOrigin: true,
    secure: false
  }
]
