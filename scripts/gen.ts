/*
 * @Description: taro page / component generator (taro standard)
 */

// eslint-disable-next-line @typescript-eslint/no-var-requires
const prompts = require("prompts")
// eslint-disable-next-line @typescript-eslint/no-var-requires
const fs = require("fs")
// eslint-disable-next-line @typescript-eslint/no-var-requires
const path = require("path")
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { execSync } = require("child_process")

type GenType = "page" | "component"

interface SubPackage {
  root: string
  pages: string[]
}
interface TabBarItem {
  pagePath: string
  text: string
}

/* ========= utils ========= */

function ensureDir(dir: string): void {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
}

function writeIfNotExists(filePath: string, content: string): void {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, content)
  }
}

function toKebabCase(str: string): string {
  return str
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .replace(/[_\s]+/g, "-")
    .toLowerCase()
}

function toPascalCase(str: string): string {
  return str.replace(/(^\w|[-_]\w)/g, m => m.replace(/[-_]/, "").toUpperCase())
}

function toTitleCase(str: string): string {
  return str.replace(/[-_]/g, " ").replace(/\b\w/g, m => m.toUpperCase())
}

/* ========= main ========= */

// 自动生成 app.config.ts
function scanPagesAndGenConfig(): void {
  const pagesDir: string = path.resolve(process.cwd(), "src/pages")
  const appConfigPath: string = path.resolve(process.cwd(), "src/app.config.ts")

  function walk(dir: string, parent = ""): string[] {
    const result: string[] = []
    let files: string[] = []
    try {
      files = fs.readdirSync(dir)
    } catch (err) {
      console.error(`❌ 读取目录失败: ${dir}`, err)
      return result
    }
    for (const file of files) {
      const fullPath = path.join(dir, file)
      const relPath = path.join(parent, file)
      let stat: any
      try {
        stat = fs.statSync(fullPath)
      } catch (err) {
        console.error(`❌ 读取文件信息失败: ${fullPath}`, err)
        continue
      }
      if (stat.isDirectory()) {
        // 只收集含有 index.tsx 的页面目录
        if (fs.existsSync(path.join(fullPath, "index.tsx"))) {
          result.push(relPath.replace(/\\/g, "/"))
        } else {
          result.push(...walk(fullPath, relPath))
        }
      }
    }
    return result
  }

  // 主包页面：pages/ 下一级目录，且不是 package 开头
  const allPages: string[] = walk(pagesDir)
  const mainPages: string[] = allPages.filter(p => !p.startsWith("package"))
  // 分包页面：pages/packageX/xxx
  const subPackageRoots: string[] = Array.from(
    new Set(allPages.filter(p => p.startsWith("package")).map(p => p.split("/").slice(0, 1).join("/")))
  )
  const subPackages: SubPackage[] = subPackageRoots
    .map(root => ({
      root: `pages/${root}`,
      pages: allPages.filter(p => p.startsWith(root + "/")).map(p => p.replace(root + "/", ""))
    }))
    .filter(pkg => pkg.pages.length > 0)

  // tabBar 只取主包前3个页面（可自定义）
  const tabBarPages: string[] = mainPages.slice(0, 3)
  const tabBar: TabBarItem[] = tabBarPages.map(p => ({
    pagePath: `pages/${p}`,
    text: toTitleCase(path.basename(p))
  }))

  // 生成 app.config.ts 内容
  const config: string = `export default defineAppConfig({
  pages: [
    ${mainPages.map(p => `'pages/${p}'`).join(",\n    ")}
  ],
  subPackages: [
    ${subPackages
      .map(
        pkg => `{
      root: '${pkg.root}',
      pages: [${pkg.pages.map(page => `'${page}'`).join(", ")}]
    }`
      )
      .join(",\n    ")}
  ],
  tabBar: {
    list: [
      ${tabBar
        .map(
          item => `{
        pagePath: '${item.pagePath}',
        text: '${item.text}'
      }`
        )
        .join(",\n      ")}
    ]
  },
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#fff',
    navigationBarTitleText: 'Taro App',
    navigationBarTextStyle: 'black'
  }
})
`
  try {
    fs.writeFileSync(appConfigPath, config)
    console.log("\n✅ 已自动生成 src/app.config.ts 路由、分包、tabBar 配置\n")
  } catch (err) {
    console.error(`❌ 写入 app.config.ts 失败:`, err)
  }
}

async function main(): Promise<void> {
  let type: GenType | "autogen" | undefined
  let name: string | undefined
  try {
    const res: { type?: GenType | "autogen"; name?: string } = await prompts(
      [
        {
          type: "select",
          name: "type",
          message: "请选择生成类型",
          choices: [
            { title: "页面 (page)", value: "page" },
            { title: "组件 (component)", value: "component" },
            { title: "自动生成 app.config.ts", value: "autogen" }
          ]
        },
        {
          type: (prev: string) => (prev === "autogen" ? null : "text"),
          name: "name",
          message: (prev: GenType) => (prev === "page" ? "请输入页面路径（如 pages/demo-detail）" : "请输入组件名称（如 Text）"),
          validate: (v: string) => (!!v.trim() ? true : "不能为空"),
          format: (v: string) => v.trim()
        }
      ],
      { onCancel: () => process.exit(0) }
    )
    type = res.type
    name = res.name
  } catch (err) {
    console.error("❌ 交互输入失败", err)
    process.exit(1)
  }

  if (type === "autogen") {
    scanPagesAndGenConfig()
    return
  }

  if (!type || !name) process.exit(1)

  /* component */
  if (type === "component") {
    try {
      execSync(`taro gen --component ${name}`, { stdio: "inherit" })
    } catch (err) {
      console.error(`❌ 组件生成失败: ${name}`, err)
    }
    return
  }

  /* page */
  const pageDir: string = path.resolve(process.cwd(), "src", name)
  const rawName: string = path.basename(name)

  const pascalName: string = toPascalCase(rawName)
  const kebabName: string = toKebabCase(rawName)
  const titleName: string = toTitleCase(rawName)

  try {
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
  } catch (err) {
    console.error(`❌ 页面生成失败: ${name}`, err)
  }
}

main()
