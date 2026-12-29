import pc from 'picocolors'
import type { PlainObject } from '@acanowl/types'
import { errorCatch, isBoolean } from '@acanowl/utils'
import { runNpm } from '@/services/exec'
import { useInputPrompts } from '@/services/prompt'

export const parseVersions = (output: string): string[] => {
  const trimmed = output.trim()
  if (!trimmed) return []
  if (trimmed.startsWith('[')) {
    try {
      const parsed: unknown = JSON.parse(trimmed)
      if (Array.isArray(parsed)) return parsed.map((item) => String(item))
    } catch {
      // 非合法 JSON（如 npm 输出的单引号数组）走下方文本解析
    }
  }
  return trimmed
    .replace(/^\[|\]$/g, '')
    .replace(/[\n\r\s]+/g, '')
    .split(',')
    .map((item) => item.replace(/^['"]|['"]$/g, ''))
    .filter(Boolean)
}

export const formatVersions = (versions: string[]): string => {
  if (!versions.length) return ''
  const maxLen = Math.max(...versions.map((item) => item.length)) + 1
  return versions.reduce((text, version, index) => {
    if (index % 4 === 0) text += '\n'
    text += pc.green(version) + pc.white(index !== versions.length - 1 ? ',' : '')
    text += ' '.repeat(maxLen - version.length)
    return text
  }, '')
}

const checkNpmVersions = async (nodeName: string[] = [], options: PlainObject) => {
  const { list = false, registry = false } = options
  let nodeNames = nodeName
  if (!nodeNames?.length) {
    const input = await useInputPrompts({ message: '请输入npm名称' })
    if (typeof input !== 'string') return
    nodeNames = input.split(/\s+/).filter(Boolean)
    if (!nodeNames.length) return
  }

  let registryPath: string | undefined
  if (isBoolean(registry) && registry) {
    const input = await useInputPrompts({ message: '请输入npm源' })
    if (typeof input !== 'string' || !input.trim()) return
    registryPath = input.trim()
  } else if (typeof registry === 'string' && registry) {
    registryPath = registry
  }

  for (const name of nodeNames) {
    try {
      const args = ['view', name, list ? 'versions' : 'version']
      if (registryPath) args.push('--registry', registryPath)
      if (list) args.push('--json')
      const output = await runNpm(args)
      if (list) {
        console.log(`${name} 所有版本: `, formatVersions(parseVersions(output)))
      } else {
        console.log(`${name} 最新版本: `, pc.green(output.trim()))
      }
    } catch (error) {
      console.error(`获取 ${name} 版本失败：`, errorCatch(error))
    }
  }
}

export default checkNpmVersions
