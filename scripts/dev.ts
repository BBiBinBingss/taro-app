import { spawn, spawnSync, type ChildProcess } from "node:child_process"
import * as fs from "node:fs"
import * as path from "node:path"

type DevOptions = {
  type: string
  env: "development" | "test"
  useProdApi: boolean
  extraArgs: string[]
}

function hasArg(name: string): boolean {
  return process.argv.slice(2).includes(name)
}

function getArgValue(name: string): string | undefined {
  const args = process.argv.slice(2)
  const index = args.indexOf(name)
  if (index < 0) return undefined
  return args[index + 1]
}

function getExtraArgs(): string[] {
  const rawArgs = process.argv.slice(2)
  const extraArgs: string[] = []

  for (let index = 0; index < rawArgs.length; index += 1) {
    const value = rawArgs[index]
    if (value === "--type") {
      index += 1
      continue
    }
    if (value === "--env") {
      index += 1
      continue
    }
    if (value === "--prod-api") continue
    extraArgs.push(value)
  }

  return extraArgs
}

function resolveLocalBin(binName: string): string {
  const localBin = path.resolve(process.cwd(), "node_modules", ".bin", process.platform === "win32" ? `${binName}.cmd` : binName)

  return fs.existsSync(localBin) ? localBin : binName
}

function needsShellExecution(command: string): boolean {
  if (process.platform !== "win32") return false
  return !path.isAbsolute(command) || /\.(cmd|bat)$/i.test(command)
}

function runInitialRoutesGen(): void {
  const tsNode = resolveLocalBin("ts-node")
  const result = spawnSync(tsNode, ["--project", "tsconfig.scripts.json", "scripts/gen.ts", "--routes"], {
    stdio: "inherit",
    shell: needsShellExecution(tsNode)
  })

  if (result.error) {
    throw result.error
  }

  if (result.status !== 0) {
    throw new Error("初始化路由生成失败")
  }
}

function spawnProcess(command: string, args: string[], env?: NodeJS.ProcessEnv): ChildProcess {
  return spawn(command, args, {
    stdio: "inherit",
    env,
    shell: needsShellExecution(command)
  })
}

function getDevOptions(): DevOptions {
  const type = getArgValue("--type")?.trim()
  if (!type) {
    throw new Error("缺少 `--type` 参数，例如：--type h5")
  }

  return {
    type,
    env: getArgValue("--env")?.trim() === "test" ? "test" : "development",
    useProdApi: hasArg("--prod-api"),
    extraArgs: getExtraArgs()
  }
}

function main(): void {
  const options = getDevOptions()
  const tsNode = resolveLocalBin("ts-node")
  const taro = resolveLocalBin("taro")

  runInitialRoutesGen()

  const routeWatcher = spawnProcess(tsNode, ["--project", "tsconfig.scripts.json", "scripts/gen.ts", "--routes", "--watch"])

  const buildArgs = ["build", "--type", options.type, "--watch", ...options.extraArgs]
  const buildEnv: NodeJS.ProcessEnv = {
    ...process.env,
    TARO_APP_ENV: options.env,
    SASS_QUIET_DEPS: "true",
    SASS_SILENCE_DEPRECATIONS: "legacy-js-api"
  }

  if (options.useProdApi) {
    buildEnv.USE_PROD_API = "true"
  }

  const buildProcess = spawnProcess(taro, buildArgs, buildEnv)

  const closeChild = (child?: ChildProcess | null): void => {
    if (!child || child.killed) return
    child.kill("SIGTERM")
  }

  const shutdown = (exitCode = 0): void => {
    closeChild(routeWatcher)
    closeChild(buildProcess)
    process.exit(exitCode)
  }

  routeWatcher.on("exit", code => {
    if (code && code !== 0) {
      console.error(`路由监听进程退出，exit code: ${code}`)
      shutdown(code)
    }
  })

  buildProcess.on("exit", code => {
    shutdown(code ?? 0)
  })

  process.on("SIGINT", () => shutdown(0))
  process.on("SIGTERM", () => shutdown(0))
}

main()
