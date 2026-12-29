import pc from 'picocolors'
import type { Choice } from 'prompts'
import { isArray, isString } from '@acanowl/utils'
import { CACHE_INSTRUCT_KEY, CLI_KEY } from '@/config'
import { useCache } from '@/services/cache'
import { useCheckboxPrompts, useConfirmPrompts, useInputPrompts } from '@/services/prompt'
import { formatTable } from '@/services/table'

type InstructionOptions = {
  create?: string
  delete?: boolean
  deleteAll?: boolean
  list?: boolean
}

const { getCache, setCache } = useCache(CACHE_INSTRUCT_KEY)

const customInstruction = async (instruction: string | string[] | undefined, options: InstructionOptions) => {
  const instructionJson = await getCache()
  try {
    const { create, delete: del, deleteAll, list } = options
    // 删除全部自定义指令不用选择/输入自定义指令
    if (!deleteAll && !list) {
      if (!instruction) {
        const choices: Choice[] = Object.entries(instructionJson).map(([title]) => ({ title, value: title }))
        if (choices.length && del) {
          instruction = await useCheckboxPrompts({ message: '请选择自定义指令', choices })
        } else {
          const input = await useInputPrompts({ message: '请输入自定义指令' })
          if (typeof input !== 'string' || !input) {
            console.log('请选择自定义指令')
            return
          }
          instruction = input
        }
        if (!instruction || (isArray(instruction) && !instruction.length)) {
          console.log('请选择自定义指令')
          return
        }
      }
    }
    // 删除单个
    if (del) {
      if (instruction) {
        if (isArray(instruction)) {
          instruction.forEach((key) => {
            if (isString(key)) delete instructionJson[key]
          })
        } else {
          delete instructionJson[instruction]
        }
        const cacheJson = await setCache(instructionJson, true)
        console.log(formatTable(cacheJson))
        console.log(`已删除 ${pc.cyan(`${CLI_KEY} ${instruction}`)} 指令`)
      }
      return
    }
    // 删除所有
    if (deleteAll) {
      const isDeleteAll = await useConfirmPrompts({ message: '是否删除所有自定义指令?', initial: false })
      if (isDeleteAll) {
        await setCache({}, true)
        console.log('已删除所有指令')
      }
      return
    }
    // 查看
    if (list) {
      if (instructionJson && Object.keys(instructionJson).length) {
        console.log(formatTable(instructionJson))
      } else {
        console.log('暂无自定义指令')
      }
      return
    }
    // 新增
    let command = create
    if (!command) {
      const input = await useInputPrompts({ message: '请输入自定义指令内容' })
      if (typeof input === 'string') command = input
    }
    if (command && isString(instruction)) {
      const cacheJson = await setCache({ [instruction]: command })
      console.log(formatTable(cacheJson))
      console.log(`新增指令成功，可通过 ${pc.cyan(`${CLI_KEY} ${instruction}`)} 执行`)
    }
  } catch (error) {
    console.log('出错：', error)
  }
}

export default customInstruction
