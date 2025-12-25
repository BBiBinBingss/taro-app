// 运行时配置（可通过 config/dev.ts、config/prod.ts 的 env 注入）

export const API_BASE_URL = (process.env.API_BASE_URL as string) || ""
