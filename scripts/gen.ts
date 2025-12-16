/*
 * @Description: taro page / component generator (taro standard)
 */

import fs from "fs"
import path from "path"
import { execSync } from "child_process"

// eslint-disable-next-line @typescript-eslint/no-var-requires
const prompts = require("prompts")

type GenType = "page" | "component"

/* ========= utils ========= */

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
}

function writeIfNotExists(filePath: string, content: string) {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, content)
  }
}

function toKebabCase(str: string) {
  return str
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .replace(/[_\s]+/g, "-")
    .toLowerCase()
}

function toPascalCase(str: string) {
  return str.replace(/(^\w|[-_]\w)/g, m => m.replace(/[-_]/, "").toUpperCase())
}

function toTitleCase(str: string) {
  return str.replace(/[-_]/g, " ").replace(/\b\w/g, m => m.toUpperCase())
}

/* ========= main ========= */

async function main() {
  const { type, name } = await prompts(
    [
      {
        type: "select",
        name: "type",
        message: "请选择生成类型",
        choices: [
          { title: "页面 (page)", value: "page" },
          { title: "组件 (component)", value: "component" }
        ]
      },
      {
        type: "text",
        name: "name",
        message: (prev: GenType) => (prev === "page" ? "请输入页面路径（如 pages/demo-detail）" : "请输入组件名称（如 Text）"),
        validate: (v: string) => (!!v.trim() ? true : "不能为空"),
        format: (v: string) => v.trim()
      }
    ],
    { onCancel: () => process.exit(0) }
  )

  if (!type || !name) process.exit(1)

  /* component */
  if (type === "component") {
    execSync(`taro gen --component ${name}`, { stdio: "inherit" })
    return
  }

  /* page */
  const pageDir = path.resolve(process.cwd(), "src", name)
  const rawName = path.basename(name)

  const pascalName = toPascalCase(rawName)
  const kebabName = toKebabCase(rawName)
  const titleName = toTitleCase(rawName)

  ensureDir(pageDir)

  writeIfNotExists(
    path.join(pageDir, "index.tsx"),
    `import { View } from "@tarojs/components"
import { useLoad, useDidShow } from "@tarojs/taro"
import "./index.scss"

export default function ${pascalName}() {
  useLoad(() => {
    // 页面加载
  })

  useDidShow(() => {
    // 页面显示
  })

  return (
    <View className="page-${kebabName}">
      ${titleName} Page
    </View>
  )
}
`
  )

  writeIfNotExists(
    path.join(pageDir, "index.scss"),
    `.page-${kebabName} {
}
`
  )

  writeIfNotExists(
    path.join(pageDir, "index.config.ts"),
    `export default definePageConfig({
  navigationBarTitleText: "${titleName}"
})
`
  )

  console.log("\n✅ taro page 生成完成\n")
}

main()
