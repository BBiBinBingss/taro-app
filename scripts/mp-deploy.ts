import { spawnSync, type SpawnSyncOptions } from "node:child_process"
import * as fs from "node:fs"
import * as readline from "node:readline"
import * as path from "node:path"

const projectPath = path.resolve(__dirname, "../") // 项目根目录

type PackageManager = "npm" | "pnpm" | "yarn"

type QRCodeTerminal = {
  generate: (text: string, opts?: { small?: boolean }) => void
}

type CommandResult = {
  stdout: string
}

function needsShellExecution(command: string): boolean {
  if (process.platform !== "win32") return false
  return !path.isAbsolute(command) || /\.(cmd|bat)$/i.test(command)
}

function runCommand(command: string, args: string[], options: SpawnSyncOptions = {}): CommandResult {
  const result = spawnSync(command, args, {
    stdio: options.stdio ?? "pipe",
    encoding: options.encoding ?? "utf8",
    shell: options.shell ?? needsShellExecution(command),
    ...options
  })

  if (result.error) {
    throw result.error
  }

  if (result.status !== 0) {
    const stderr = result.stderr ? `\n${String(result.stderr)}` : ""
    throw new Error(`Command failed: ${command} ${args.join(" ")}${stderr}`)
  }

  return {
    stdout: typeof result.stdout === "string" ? result.stdout : ""
  }
}

function commandExists(command: string, args: string[] = ["--help"]): boolean {
  try {
    runCommand(command, args, { stdio: "ignore" })
    return true
  } catch {
    return false
  }
}

function detectPackageManager(root: string): PackageManager {
  if (fs.existsSync(path.join(root, "pnpm-lock.yaml"))) return "pnpm"
  if (fs.existsSync(path.join(root, "yarn.lock"))) return "yarn"
  return "npm"
}

function loadQRCodeTerminal(root: string): QRCodeTerminal {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    return require("qrcode-terminal") as QRCodeTerminal
  } catch {
    const installTool = detectPackageManager(root)
    console.log(`未检测到 qrcode-terminal，正在使用 ${installTool} 自动安装...`)

    try {
      if (installTool === "pnpm") {
        runCommand("pnpm", ["add", "qrcode-terminal", "-D"], { stdio: "inherit", cwd: root })
      } else if (installTool === "yarn") {
        runCommand("yarn", ["add", "qrcode-terminal", "--dev"], { stdio: "inherit", cwd: root })
      } else {
        runCommand("npm", ["install", "qrcode-terminal", "--save-dev"], { stdio: "inherit", cwd: root })
      }

      // 安装后尝试重新加载
      try {
        // 清除 require 缓存
        delete require.cache[require.resolve("qrcode-terminal")]
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const qrcode = require("qrcode-terminal") as QRCodeTerminal
        console.log("qrcode-terminal 安装成功！")
        return qrcode
      } catch {
        // 如果还是失败，可能需要重新运行脚本
        console.log("qrcode-terminal 已安装，请重新运行此命令。")
        process.exit(0)
      }
    } catch {
      console.error("自动安装 qrcode-terminal 失败，请手动安装后重试。")
      process.exit(1)
    }
  }
}

type ProjectConfig = {
  appid?: string
  version?: string
  setting?: {
    es6?: boolean
    enhance?: boolean
    minified?: boolean
    [key: string]: unknown
  }
  [key: string]: unknown
}

// 自动读取 .env.production 中的 TARO_APP_ID
function getEnvAppid(): string {
  const envPath = path.join(projectPath, ".env.production")
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, "utf8")
    // 支持 TARO_APP_ID="xxx" 或 TARO_APP_ID=xxx
    const match = envContent.match(/TARO_APP_ID\s*=\s*"?([^"\n\r]+)"?/)
    if (match) return match[1]
  }
  return ""
}

const defaultAppid = getEnvAppid() || "请填写你的默认appid" // TODO: 修改为你的默认appid

function getWechatDevtoolsCliCandidates(): string[] {
  const envCli = process.env.WECHAT_DEVTOOLS_CLI?.trim()
  const candidates = new Set<string>()

  if (envCli) {
    candidates.add(envCli)
  }

  if (process.platform === "darwin") {
    candidates.add("/Applications/wechatwebdevtools.app/Contents/MacOS/cli")
    candidates.add("cli")
  }

  if (process.platform === "win32") {
    candidates.add("cli")
    candidates.add("cli.bat")
    candidates.add("D:/Program Files/_Develop/微信web开发者工具/cli.bat")
    candidates.add("C:/Program Files (x86)/Tencent/微信web开发者工具/cli.bat")
    candidates.add("C:/Program Files/Tencent/微信web开发者工具/cli.bat")
    candidates.add("C:/Program Files (x86)/Tencent/WeChat DevTools/cli.bat")
    candidates.add("C:/Program Files/Tencent/WeChat DevTools/cli.bat")
  }

  candidates.add("cli")

  return Array.from(candidates)
}

function resolveWechatDevtoolsCli(): string {
  for (const candidate of getWechatDevtoolsCliCandidates()) {
    if (path.isAbsolute(candidate) && !fs.existsSync(candidate)) {
      continue
    }

    if (commandExists(candidate)) {
      return candidate
    }
  }

  console.error("未检测到微信开发者工具 CLI，请先配置环境变量 WECHAT_DEVTOOLS_CLI 或将 cli 加入 PATH。")
  process.exit(1)
}

function resolveProjectConfigPath(preferredRoot: string): string {
  const candidates = [
    path.join(preferredRoot, "project.config.json"),
    path.join(projectPath, "project.config.json"),
    path.join(projectPath, "dist", "project.config.json")
  ]

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate
    }
  }

  return path.join(preferredRoot, "project.config.json")
}

function ensureProjectConfig(targetDir: string, appid: string, version: string): string {
  const configPath = resolveProjectConfigPath(targetDir)
  let config: ProjectConfig = {}

  if (fs.existsSync(configPath)) {
    config = JSON.parse(fs.readFileSync(configPath, "utf8")) as ProjectConfig
  }

  config.appid = appid
  config.version = version
  config.compileType = config.compileType || "miniprogram"
  config.miniprogramRoot = config.miniprogramRoot || "./"

  if (!config.setting) {
    config.setting = {}
  }

  config.setting.es6 = true
  config.setting.enhance = true
  config.setting.minified = true

  fs.writeFileSync(configPath, JSON.stringify(config, null, 2))
  return configPath
}

// 读取当前版本号
function getCurrentVersion(): string {
  const projectConfigPath = resolveProjectConfigPath(projectPath)
  if (fs.existsSync(projectConfigPath)) {
    const config = JSON.parse(fs.readFileSync(projectConfigPath, "utf8")) as ProjectConfig
    return config.version || "1.0.0"
  }
  return "1.0.0"
}

// 交互输入
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
})

function prompt(question: string): Promise<string> {
  return new Promise(resolve => rl.question(question, resolve))
}

;(async () => {
  const qrcode = loadQRCodeTerminal(projectPath)

  const appid = (await prompt(`请输入小程序appid（默认：${defaultAppid}）：`)) || defaultAppid

  const currentVersion = getCurrentVersion()
  const version = (await prompt(`请输入版本号（当前：${currentVersion}）：`)) || currentVersion

  const desc = await prompt("请输入版本说明：")

  rl.close()

  // 自动检测包管理器并打包
  const pkgTool = detectPackageManager(projectPath)
  const pkgToolDisplay = pkgTool
  const cliCmd = resolveWechatDevtoolsCli()
  const distProjectPath = path.join(projectPath, "dist")

  try {
    console.log(`开始打包... [使用: ${pkgTool}]`)
    runCommand(pkgTool, ["run", "build:weapp"], { stdio: "inherit", cwd: projectPath })
    console.log("打包完成！")

    const configPath = ensureProjectConfig(distProjectPath, appid, version)
    console.log(`已更新 ${path.relative(projectPath, configPath)}（已启用 ES5 编译配置）`)

    // 上传
    console.log("开始上传...")
    runCommand(
      cliCmd,
      [
        "upload",
        "--project",
        distProjectPath,
        "--appid",
        appid,
        "--version",
        version,
        "--desc",
        desc,
        "--compile-type",
        "miniprogram",
        "--enable-es6",
        "--enable-minify"
      ],
      { stdio: "inherit" }
    )
    console.log("上传成功！")

    // 生成体验版二维码并输出 base64
    console.log("生成二维码...")
    const previewRes = runCommand(cliCmd, [
      "preview",
      "--project",
      distProjectPath,
      "--appid",
      appid,
      "--qrcode-format",
      "base64"
    ]).stdout

    // 解析 base64 字符串
    const match = previewRes.match(/base64,([A-Za-z0-9+/=]+)/)
    if (match?.[1]) {
      // 直接在终端显示二维码
      qrcode.generate(match[1], { small: true })
      console.log(`二维码已在终端显示。\n本次打包使用：${pkgToolDisplay}`)
    } else {
      console.log("未能解析二维码 base64，原始输出：", previewRes)
    }
  } catch (err) {
    console.error("打包、上传或生成二维码失败：", err)
    process.exit(1)
  }
})()
