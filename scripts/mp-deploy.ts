import { execSync } from "node:child_process"
import * as fs from "node:fs"
import * as readline from "node:readline"
import * as path from "node:path"

const projectPath = path.resolve(__dirname, "../") // 项目根目录

type PackageManager = "npm" | "pnpm" | "yarn"

type QRCodeTerminal = {
  generate: (text: string, opts?: { small?: boolean }) => void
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
        execSync("pnpm add qrcode-terminal -D", { stdio: "inherit" })
      } else if (installTool === "yarn") {
        execSync("yarn add qrcode-terminal --dev", { stdio: "inherit" })
      } else {
        execSync("npm install qrcode-terminal --save-dev", {
          stdio: "inherit"
        })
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

// 读取当前版本号
function getCurrentVersion(): string {
  const projectConfigPath = path.join(projectPath, "project.config.json")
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

  // 更新 project.config.json 里的 appid 和 version，并强制启用 ES5 编译
  const configPath = path.join(projectPath, "project.config.json")
  if (fs.existsSync(configPath)) {
    const config = JSON.parse(fs.readFileSync(configPath, "utf8")) as ProjectConfig
    config.appid = appid
    config.version = version

    // 强制启用 ES5 编译选项
    if (!config.setting) {
      config.setting = {}
    }
    config.setting.es6 = true // 开启 ES6 转 ES5
    config.setting.enhance = true // 开启增强编译
    config.setting.minified = true // 开启代码压缩（生产环境建议开启）

    fs.writeFileSync(configPath, JSON.stringify(config, null, 2))
    console.log("已更新 project.config.json（已强制启用 ES5 编译）")
  }

  // 自动检测包管理器并打包
  const pkgTool = detectPackageManager(projectPath)
  const pkgToolDisplay = pkgTool

  // 自动检测微信开发者工具 CLI 路径
  let cliCmd = "/Applications/wechatwebdevtools.app/Contents/MacOS/cli"
  if (!fs.existsSync(cliCmd)) {
    // 如果绝对路径不存在，尝试使用 PATH 中的 cli
    try {
      execSync("cli --help", { stdio: "ignore" })
      cliCmd = "cli"
    } catch {
      console.error("未检测到微信开发者工具 CLI，请检查安装和环境变量！")
      process.exit(1)
    }
  }

  try {
    console.log(`开始打包... [使用: ${pkgTool}]`)
    execSync(`${pkgTool} run build:weapp`, { stdio: "inherit" })
    console.log("打包完成！")

    // 上传
    console.log("开始上传...")
    execSync(
      `${cliCmd} upload --project ${projectPath} --appid ${appid} --version ${version} --desc "${desc}" --compile-type miniprogram --enable-es6 --enable-minify`,
      { stdio: "inherit" }
    )
    console.log("上传成功！")

    // 生成体验版二维码并输出 base64
    console.log("生成二维码...")
    const previewRes = execSync(`${cliCmd} preview --project ${projectPath} --appid ${appid} --qrcode-format base64`, {
      encoding: "utf8"
    }) as unknown as string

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
