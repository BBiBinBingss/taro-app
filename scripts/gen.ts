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
const { spawnSync } = require("child_process")

type GenType = "page" | "component"

interface SubPackage {
  root: string
  pages: string[]
}

type RouteAuth = "public" | "protected"

type PageRouteInfo = {
  /** 形如：pages/index/index、pages/subpackages/login/login/index */
  route: string
  /** 页面目录相对 src/pages 的路径（不含 pages/ 前缀） */
  pageDirRel: string
  /** 页面 index.config.ts 的绝对路径 */
  configPath: string
}

type RouteGenResult = {
  mainPages: string[]
  subPackages: SubPackage[]
  routes: PageRouteInfo[]
}

type WriteGeneratedOptions = {
  silentIfUnchanged?: boolean
}

const SUBPACKAGE_DIR_CANDIDATES = ["subpackages", "subPackages"] as const
const DEFAULT_SUBPACKAGE_DIR = "subpackages"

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

function getPathIdentity(targetPath: string): string {
  try {
    const realPath = fs.realpathSync.native ? fs.realpathSync.native(targetPath) : fs.realpathSync(targetPath)
    return normalizeSlash(realPath).toLowerCase()
  } catch {
    return normalizeSlash(path.resolve(targetPath)).toLowerCase()
  }
}

function getExistingSubpackageDirNames(): string[] {
  const pagesDir = path.resolve(process.cwd(), "src/pages")
  if (!fs.existsSync(pagesDir)) return []

  const allowedNames = new Set(SUBPACKAGE_DIR_CANDIDATES.map(dirName => dirName.toLowerCase()))
  const dirsByLowerName = new Map<string, string>()

  try {
    const entries = fs.readdirSync(pagesDir, { withFileTypes: true })
    for (const entry of entries) {
      if (!entry.isDirectory()) continue
      const lowerName = entry.name.toLowerCase()
      if (!allowedNames.has(lowerName)) continue
      if (!dirsByLowerName.has(lowerName)) {
        dirsByLowerName.set(lowerName, entry.name)
      }
    }
  } catch {
    return []
  }

  return Array.from(dirsByLowerName.values()).sort((a, b) => a.localeCompare(b))
}

function getPreferredSubpackageDirName(): string {
  return getExistingSubpackageDirNames()[0] ?? DEFAULT_SUBPACKAGE_DIR
}

function writeFileIfChanged(filePath: string, content: string): boolean {
  const nextContent = content.endsWith("\n") ? content : `${content}\n`

  try {
    if (fs.existsSync(filePath)) {
      const prevContent = fs.readFileSync(filePath, "utf8")
      if (prevContent === nextContent) return false
    }
  } catch {
    // ignore
  }

  fs.writeFileSync(filePath, nextContent)
  return true
}

function getSubpackageRoots(): string[] {
  const pagesDir = path.resolve(process.cwd(), "src/pages")
  const rootsByKey = new Map<string, string>()
  const visitedParents = new Set<string>()

  const addChildrenAsRoots = (parentRel: string) => {
    const full = path.join(pagesDir, parentRel)
    if (!fs.existsSync(full)) return
    const parentKey = getPathIdentity(full)
    if (visitedParents.has(parentKey)) return
    visitedParents.add(parentKey)

    let entries: string[] = []
    try {
      entries = fs.readdirSync(full)
    } catch {
      return
    }
    for (const name of entries) {
      const childFull = path.join(full, name)
      try {
        if (!fs.statSync(childFull).isDirectory()) continue
      } catch {
        continue
      }

      const root = normalizeSlash(path.join(parentRel, name))
      const rootKey = root.toLowerCase()
      if (!rootsByKey.has(rootKey)) {
        rootsByKey.set(rootKey, root)
      }
    }
  }

  for (const dirName of getExistingSubpackageDirNames()) {
    addChildrenAsRoots(dirName)
  }

  // 兼容旧规则：pages/packageX
  if (fs.existsSync(pagesDir)) {
    let entries: string[] = []
    try {
      entries = fs.readdirSync(pagesDir)
    } catch {
      entries = []
    }
    for (const name of entries) {
      if (!name.startsWith("package")) continue
      try {
        const full = path.join(pagesDir, name)
        if (!fs.statSync(full).isDirectory()) continue
        const rootKey = name.toLowerCase()
        if (!rootsByKey.has(rootKey)) {
          rootsByKey.set(rootKey, name)
        }
      } catch {
        continue
      }
    }
  }

  return Array.from(rootsByKey.values()).sort((a, b) => a.localeCompare(b))
}

function normalizePageRel(input: string): string {
  let v = normalizeSlash((input ?? "").trim())
  v = v.replace(/^\/+/, "")
  v = v.replace(/^src\//, "")
  v = v.replace(/^pages\//, "")
  v = v.replace(/\/+$/, "")
  return v
}

function normalizeSubRoot(input: string): string {
  let v = normalizePageRel(input)
  if (!v) return v
  const preferredDir = getPreferredSubpackageDirName()
  if (v === "subpackages" || v.startsWith("subpackages/")) {
    const rest = v === "subpackages" ? "" : v.slice("subpackages/".length)
    return rest ? `${preferredDir}/${rest}` : preferredDir
  }
  if (v === "subPackages" || v.startsWith("subPackages/")) {
    const rest = v === "subPackages" ? "" : v.slice("subPackages/".length)
    return rest ? `${preferredDir}/${rest}` : preferredDir
  }
  if (v.startsWith("package")) return v
  return `${preferredDir}/${v}`
}

/* ========= main ========= */

function normalizeSlash(p: string): string {
  return p.replace(/\\/g, "/")
}

function listPageDirs(pagesDir: string): string[] {
  function walk(dir: string, parentRel: string): string[] {
    const result: string[] = []

    // 跳过页面内/页面旁的 components 目录（不参与路由）
    if (path.basename(dir) === "components") {
      return result
    }
    let files: string[] = []
    try {
      files = fs.readdirSync(dir)
    } catch (err) {
      console.error(`❌ 读取目录失败: ${dir}`, err)
      return result
    }

    // 当前目录如果包含 index.tsx，则它就是一个页面目录，不再深入
    if (fs.existsSync(path.join(dir, "index.tsx"))) {
      result.push(normalizeSlash(parentRel))
      return result
    }

    for (const file of files) {
      const fullPath = path.join(dir, file)
      let stat: any
      try {
        stat = fs.statSync(fullPath)
      } catch (err) {
        console.error(`❌ 读取文件信息失败: ${fullPath}`, err)
        continue
      }
      if (!stat.isDirectory()) continue

      if (file === "components") continue

      const nextRel = parentRel ? path.join(parentRel, file) : file
      result.push(...walk(fullPath, nextRel))
    }

    return result
  }

  return walk(pagesDir, "")
}

function genRoutesFromPages(): RouteGenResult {
  const pagesDir: string = path.resolve(process.cwd(), "src/pages")
  const pageDirs: string[] = listPageDirs(pagesDir).filter(Boolean)

  const mainPages: string[] = []
  const subPackageMap: Map<string, Set<string>> = new Map()
  const routes: PageRouteInfo[] = []
  const subPackagesDirNames = new Set(["subpackages", "subPackages"])

  for (const pageDirRel of pageDirs) {
    const segments = pageDirRel.split("/").filter(Boolean)
    const top = segments[0] ?? ""

    const entryInDir = pageDirRel ? `${pageDirRel}/index` : "index"

    const configPath = path.join(pagesDir, pageDirRel, "index.config.ts")

    // 新规则：pages/subpackages/<pkg>/** 作为分包
    if (subPackagesDirNames.has(top)) {
      const pkgName = segments[1]
      if (!pkgName) continue

      const root = `${top}/${pkgName}`
      const subDirRel = segments.slice(2).join("/")
      const subEntry = subDirRel ? `${subDirRel}/index` : "index"
      if (!subPackageMap.has(root)) subPackageMap.set(root, new Set())
      subPackageMap.get(root)!.add(subEntry)

      routes.push({
        route: `pages/${top}/${pkgName}/${subEntry}`,
        pageDirRel,
        configPath
      })
      continue
    }

    // 兼容旧规则：pages/packageX/** 作为分包（不强制使用）
    if (top.startsWith("package")) {
      const root = top
      const subDirRel = segments.slice(1).join("/")
      const subEntry = subDirRel ? `${subDirRel}/index` : "index"
      if (!subPackageMap.has(root)) subPackageMap.set(root, new Set())
      subPackageMap.get(root)!.add(subEntry)

      routes.push({
        route: `pages/${root}/${subEntry}`,
        pageDirRel,
        configPath
      })
      continue
    }

    const route = `pages/${entryInDir}`
    mainPages.push(route)

    routes.push({
      route,
      pageDirRel,
      configPath
    })
  }

  mainPages.sort()
  const subPackages: SubPackage[] = Array.from(subPackageMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([root, pagesSet]) => ({
      root: `pages/${root}`,
      pages: Array.from(pagesSet).sort()
    }))

  return { mainPages, subPackages, routes }
}

function readRouteAuthFromPageConfig(configPath: string): RouteAuth | undefined {
  if (!fs.existsSync(configPath)) return
  let content = ""
  try {
    content = fs.readFileSync(configPath, "utf8")
  } catch {
    return
  }

  // 仅解析简单声明：export const routeMeta = { auth: "public" | "protected" }
  const m = content.match(/\bauth\s*:\s*["'](public|protected)["']/)
  return (m?.[1] as RouteAuth | undefined) ?? undefined
}

function writeRoutesMetaGeneratedFile(routes: PageRouteInfo[], options: WriteGeneratedOptions = {}): boolean {
  const metaPath = path.resolve(process.cwd(), "src/routes.meta.generated.ts")

  const whiteList: string[] = []
  const protectedList: string[] = []

  for (const r of routes) {
    const auth = readRouteAuthFromPageConfig(r.configPath)
    if (auth === "public") whiteList.push(r.route)
    if (auth === "protected") protectedList.push(r.route)
  }

  whiteList.sort()
  protectedList.sort()

  const content = `/* eslint-disable */
// 此文件由 scripts/gen.ts 自动生成，请勿手动修改。

export const whiteList: string[] = ${JSON.stringify(whiteList, null, 2)}

export const protectedList: string[] = ${JSON.stringify(protectedList, null, 2)}

export default {
  whiteList,
  protectedList
}
`

  try {
    const changed = writeFileIfChanged(metaPath, content)
    if (changed) {
      console.log("\n✅ 已更新 src/routes.meta.generated.ts（whiteList/protectedList）\n")
    } else if (!options.silentIfUnchanged) {
      console.log("ℹ️ src/routes.meta.generated.ts 无变化")
    }
    return changed
  } catch (err) {
    console.error("❌ 写入 routes.meta.generated.ts 失败:", err)
    return false
  }
}

function writeRoutesGeneratedFile(options: WriteGeneratedOptions = {}): boolean {
  const routesPath = path.resolve(process.cwd(), "src/routes.generated.ts")
  const { mainPages, subPackages, routes } = genRoutesFromPages()

  const content = `/* eslint-disable */
// 此文件由 scripts/gen.ts 自动生成，请勿手动修改。

export const pages: string[] = ${JSON.stringify(mainPages, null, 2)}

export const subPackages: { root: string; pages: string[] }[] = ${JSON.stringify(subPackages, null, 2)}

export default {
  pages,
  subPackages
}
`

  let routesChanged = false
  try {
    routesChanged = writeFileIfChanged(routesPath, content)
    if (routesChanged) {
      console.log("\n✅ 已更新 src/routes.generated.ts（pages/subPackages）\n")
    } else if (!options.silentIfUnchanged) {
      console.log("ℹ️ src/routes.generated.ts 无变化")
    }
  } catch (err) {
    console.error("❌ 写入 routes.generated.ts 失败:", err)
  }

  const metaChanged = writeRoutesMetaGeneratedFile(routes, options)
  return routesChanged || metaChanged
}

function hasArg(name: string): boolean {
  return process.argv.slice(2).includes(name)
}

function runTaroCli(args: string[]): void {
  const taroBin = path.resolve(process.cwd(), "node_modules", ".bin", process.platform === "win32" ? "taro.cmd" : "taro")
  const command = fs.existsSync(taroBin) ? taroBin : "taro"
  const result = spawnSync(command, args, {
    stdio: "inherit",
    shell: process.platform === "win32" && (command === "taro" || /\.(cmd|bat)$/i.test(command))
  })

  if (result.error) {
    throw result.error
  }

  if (result.status !== 0) {
    throw new Error(`taro ${args.join(" ")} 执行失败`)
  }
}

function debounce(fn: (...args: any[]) => void, waitMs: number): (...args: any[]) => void {
  let timer: NodeJS.Timeout | null = null

  return (...args: any[]) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => fn(...args), waitMs)
  }
}

function collectWatchDirs(rootDir: string): string[] {
  const dirs: string[] = []

  const walk = (currentDir: string): void => {
    if (!fs.existsSync(currentDir)) return
    if (path.basename(currentDir) === "components") return

    dirs.push(currentDir)

    let entries: Array<{ isDirectory: () => boolean; name: string }> = []
    try {
      entries = fs.readdirSync(currentDir, { withFileTypes: true })
    } catch {
      return
    }

    for (const entry of entries) {
      if (!entry.isDirectory()) continue
      walk(path.join(currentDir, entry.name))
    }
  }

  walk(rootDir)
  return dirs
}

function watchRoutes(): void {
  const pagesDir = path.resolve(process.cwd(), "src/pages")
  ensureDir(pagesDir)

  writeRoutesGeneratedFile({ silentIfUnchanged: true })

  const watchers = new Map<string, ReturnType<typeof fs.watch>>()

  const scheduleRegenerate = debounce(() => {
    const changed = writeRoutesGeneratedFile({ silentIfUnchanged: true })
    if (changed) {
      console.log("👀 检测到页面/路由变更，已刷新生成文件")
    }
  }, 120)

  const refreshWatchers = () => {
    const nextDirs = new Set(collectWatchDirs(pagesDir))

    for (const [dir, watcher] of watchers) {
      if (nextDirs.has(dir)) continue
      watcher.close()
      watchers.delete(dir)
    }

    for (const dir of nextDirs) {
      if (watchers.has(dir)) continue

      try {
        const watcher = fs.watch(dir, () => {
          refreshWatchers()
          scheduleRegenerate()
        })
        watchers.set(dir, watcher)
      } catch (err) {
        console.warn(`⚠️ 无法监听目录: ${normalizeSlash(path.relative(process.cwd(), dir))}`, err)
      }
    }
  }

  refreshWatchers()
  console.log("👀 正在持续监听 `src/pages`，路由变更将自动刷新")

  const closeAll = () => {
    for (const watcher of watchers.values()) {
      watcher.close()
    }
    watchers.clear()
  }

  process.on("SIGINT", () => {
    closeAll()
    process.exit(0)
  })

  process.on("SIGTERM", () => {
    closeAll()
    process.exit(0)
  })
}

async function main(): Promise<void> {
  if (hasArg("--routes")) {
    if (hasArg("--watch")) {
      watchRoutes()
      return
    }
    writeRoutesGeneratedFile()
    return
  }

  let type: GenType | "autogen" | undefined
  let name: string | undefined
  const subRoots = getSubpackageRoots()

  try {
    const resType: { type?: GenType | "autogen" } = await prompts(
      {
        type: "select",
        name: "type",
        message: "请选择生成类型",
        choices: [
          { title: "页面 (page)", value: "page" },
          { title: "组件 (component)", value: "component" },
          { title: "自动生成路由 (routes.generated.ts)", value: "autogen" }
        ]
      },
      { onCancel: () => process.exit(0) }
    )
    type = resType.type

    if (type === "autogen") {
      writeRoutesGeneratedFile()
      return
    }

    if (type === "component") {
      const resComp: { name?: string } = await prompts(
        {
          type: "text",
          name: "name",
          message: "请输入组件名称（如 Text）",
          validate: (v: string) => (!!v.trim() ? true : "不能为空"),
          format: (v: string) => v.trim()
        },
        { onCancel: () => process.exit(0) }
      )
      name = resComp.name
    }

    if (type === "page") {
      const resPage: { scope?: "main" | "sub"; subRoot?: string; pageRel?: string } = await prompts(
        [
          {
            type: "select",
            name: "scope",
            message: "请选择页面归属",
            choices: [
              { title: "主包（pages/…）", value: "main" },
              { title: "分包（subpackages/subPackages/packageX）", value: "sub" }
            ]
          },
          {
            type: (prev: "main" | "sub") => {
              if (prev !== "sub") return null
              return subRoots.length > 0 ? "select" : "text"
            },
            name: "subRoot",
            message: () => (subRoots.length > 0 ? "请选择分包根目录" : "请输入分包名称（将生成在 pages/subpackages/<name>）"),
            choices: subRoots.map(r => ({ title: r, value: r })),
            validate: (v: string) => (!!String(v ?? "").trim() ? true : "不能为空"),
            format: (v: string) => String(v ?? "").trim()
          },
          {
            type: "text",
            name: "pageRel",
            message: "请输入页面文件夹名（如 demo-detail 或 order/detail）",
            validate: (v: string) => (!!normalizePageRel(v) ? true : "不能为空"),
            format: (v: string) => normalizePageRel(v)
          }
        ],
        { onCancel: () => process.exit(0) }
      )

      const pageRel = normalizePageRel(resPage.pageRel || "")
      if (!pageRel) process.exit(1)

      if (resPage.scope === "sub") {
        const root = normalizeSubRoot(resPage.subRoot || "")
        if (!root) process.exit(1)
        name = `pages/${root}/${pageRel}`
      } else {
        name = `pages/${pageRel}`
      }
    }
  } catch (err) {
    console.error("❌ 交互输入失败", err)
    process.exit(1)
  }

  if (!type || !name) process.exit(1)

  /* component */
  if (type === "component") {
    try {
      runTaroCli(["gen", "--component", name])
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

    // 自动刷新 routes.generated.ts
    writeRoutesGeneratedFile()
  } catch (err) {
    console.error(`❌ 页面生成失败: ${name}`, err)
  }
}

main()
