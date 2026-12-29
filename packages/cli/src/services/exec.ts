import { spawn } from 'child_process'
import { execFile } from 'child_process'
import { existsSync } from 'fs'
import { dirname, join } from 'path'
import { promisify } from 'util'

const execFileAsync = promisify(execFile)

// 执行命令并收集完整 stdout（命令与参数分离，避免 shell 注入）
export const runCommand = async (command: string, args: string[] = [], shell: boolean = false): Promise<string> => {
  const { stdout } = await execFileAsync(command, args, {
    encoding: 'utf8',
    maxBuffer: 10 * 1024 * 1024,
    windowsHide: true,
    shell
  })
  return stdout
}

// 定位 npm-cli.js：直接通过 node 执行，避免 Windows 下 execFile('npm.cmd') 触发 EINVAL
const resolveNpmCli = (): string | undefined => {
  const candidates = [
    join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js'),
    join(dirname(process.execPath), '..', 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js'),
    process.env.APPDATA ? join(process.env.APPDATA, 'npm', 'node_modules', 'npm', 'bin', 'npm-cli.js') : ''
  ].filter(Boolean)
  return candidates.find((file) => existsSync(file))
}

// 执行 npm 子命令
export const runNpm = (args: string[]): Promise<string> => {
  const npmCli = resolveNpmCli()
  if (npmCli) return runCommand(process.execPath, [npmCli, ...args])
  return runCommand('npm', args, process.platform === 'win32')
}

// 执行用户自定义 shell 指令，继承 stdio 以实时输出
export const runShell = (command: string): Promise<void> =>
  new Promise((resolve, reject) => {
    const child = spawn(command, {
      shell: true,
      stdio: 'inherit',
      windowsHide: false
    })
    child.on('error', reject)
    child.on('close', (code) => {
      if (code === 0) {
        resolve()
      } else {
        reject(new Error(`命令退出码 ${code}`))
      }
    })
  })
