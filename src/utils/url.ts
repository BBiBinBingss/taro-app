/*
 * @Author: bbibinbings
 * @Date: 2026-04-01
 * @Description: URL 与 query 工具模块
 */

/** query 参数对象类型。 */
export type QueryParams = Record<string, string | number | boolean | null | undefined>

export function toQueryString(params?: QueryParams): string {
  if (!params) return ""

  const pairs = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)

  return pairs.join("&")
}

export function appendQuery(url: string, params?: QueryParams): string {
  const queryString = toQueryString(params)
  if (!queryString) return url

  return url.includes("?") ? `${url}&${queryString}` : `${url}?${queryString}`
}

export function parseQuery(url: string): Record<string, string> {
  const queryString = url.split("?")[1] || ""
  if (!queryString) return {}

  return queryString.split("&").reduce<Record<string, string>>((acc, pair) => {
    if (!pair) return acc

    const [key, value = ""] = pair.split("=")
    acc[decodeURIComponent(key)] = decodeURIComponent(value)
    return acc
  }, {})
}

export function getRedirectUrl(url: string): string {
  const query = parseQuery(url)
  return query.redirect || ""
}
