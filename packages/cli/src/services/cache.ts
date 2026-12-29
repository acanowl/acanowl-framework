import { existsSync } from 'fs'
import { mkdir, readFile, writeFile } from 'fs/promises'
import { homedir } from 'os'
import { join } from 'path'
import type { PlainObject } from '@acanowl/types'
import { isPlainObject } from '@acanowl/utils'

// 缓存统一放在用户目录下，避免写入全局包安装目录（升级丢失 / 只读）
const CACHE_DIR = join(homedir(), '.acanowl', 'cache')

export const useCache = (fileName: string) => {
  const cacheFilePath = join(CACHE_DIR, `${fileName}.json`)

  const ensureCacheDir = async () => {
    if (!existsSync(CACHE_DIR)) {
      await mkdir(CACHE_DIR, { recursive: true })
    }
  }

  const getCache = async (): Promise<PlainObject> => {
    await ensureCacheDir()
    if (!existsSync(cacheFilePath)) {
      await writeFile(cacheFilePath, '{}', 'utf8')
      return {}
    }
    try {
      const content = await readFile(cacheFilePath, 'utf8')
      const data: unknown = JSON.parse(content || '{}')
      return isPlainObject(data) ? data : {}
    } catch {
      return {}
    }
  }

  const getCacheByKey = async (key: string) => {
    const cache = await getCache()
    return cache[key]
  }

  const setCache = async (params: PlainObject, cover: boolean = false): Promise<PlainObject> => {
    const cache = await getCache()
    Object.assign(cache, params)
    const result = cover ? params : cache
    await writeFile(cacheFilePath, JSON.stringify(result, null, 2), 'utf8')
    return result
  }

  return { getCache, getCacheByKey, setCache }
}
