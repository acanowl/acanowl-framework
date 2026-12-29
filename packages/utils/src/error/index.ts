import { isPlainObject } from '../valid'

/**
 * 提取错误信息（Error 转为 `name：message`，普通对象取 message / errMsg，其余原样返回）
 * @group Error
 * @param {unknown} error 捕获到的错误
 * @returns {unknown}
 */
export const errorCatch = (error: unknown): unknown => {
  if (error instanceof Error) {
    return `${error.name}：${error.message}`
  }
  if (isPlainObject(error)) {
    return error.message || error.errMsg
  }
  return error
}
