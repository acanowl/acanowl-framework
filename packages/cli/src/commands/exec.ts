import pc from 'picocolors'
import { errorCatch, isString } from '@acanowl/utils'
import { CACHE_INSTRUCT_KEY, CLI_KEY } from '@/config'
import { useCache } from '@/services/cache'
import { runShell } from '@/services/exec'

const { getCacheByKey } = useCache(CACHE_INSTRUCT_KEY)

const execInstruction = async (instructionKey?: string) => {
  if (!instructionKey) return
  try {
    const instruction = await getCacheByKey(instructionKey)
    if (isString(instruction) && instruction) {
      await runShell(instruction)
    } else {
      console.log(`未找到 ${pc.cyan(`${CLI_KEY} ${instructionKey}`)} 指令`)
    }
  } catch (error) {
    console.error('出错：', errorCatch(error))
  }
}

export default execInstruction
