import type { PlainObject } from '@acanowl/types'
import { isDefined, isValidNumber, isValidString } from '../valid'

type NumberParts = {
  negative: boolean
  intPart: string
  decimalPart: string
}

// 科学计数法指数绝对值上限、展开后字符串长度上限、小数位长度上限，超出均按非法输入处理
const MAX_EXPONENT = 1000
const MAX_EXPANDED_LENGTH = 10000
const MAX_DECIMAL_LIMIT = 1000

// 展开科学计数法字符串，如 1e-7 => 0.0000001、1e+21 => 1000000000000000000000；超限返回 null
const expandScientific = (str: string): string | null => {
  const match = str.match(/^(\d*)(?:\.(\d*))?[eE]([+-]?\d+)$/)
  if (!match) return str
  const [, intRaw = '', decRaw = '', expRaw] = match
  const exponent = Number(expRaw)
  if (!Number.isInteger(exponent) || Math.abs(exponent) > MAX_EXPONENT) return null
  const digits = intRaw + decRaw || '0'
  const decimalPos = intRaw.length + exponent
  let expanded: string
  if (decimalPos <= 0) expanded = '0.' + '0'.repeat(-decimalPos) + digits
  else if (decimalPos >= digits.length) expanded = digits + '0'.repeat(decimalPos - digits.length)
  else expanded = digits.slice(0, decimalPos) + '.' + digits.slice(decimalPos)
  return expanded.length > MAX_EXPANDED_LENGTH ? null : expanded
}

// 解析数值为整数部分、小数部分与符号，非数值返回 null
const parseNumberParts = (value: unknown): NumberParts | null => {
  if (!isDefined(value)) return null
  let raw: string
  if (isValidNumber(value)) {
    raw = String(value)
  } else if (isValidString(value)) {
    raw = value.trim()
  } else {
    return null
  }
  if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(raw)) return null
  const negative = raw.startsWith('-')
  raw = raw.replace(/^[+-]/, '')
  const expanded = expandScientific(raw)
  if (expanded === null) return null
  const [intRaw = '0', decimalPart = ''] = expanded.split('.')
  const intPart = intRaw.replace(/^0+(?=\d)/, '') || '0'
  return { negative, intPart, decimalPart }
}

// 十进制数字串加一（保持位数，进位时自动补位）
const incrementDigits = (digits: string): string => {
  const chars = digits.split('')
  let index = chars.length - 1
  let carry = 1
  while (index >= 0 && carry) {
    const next = Number(chars[index]) + carry
    chars[index] = String(next % 10)
    carry = Math.floor(next / 10)
    index--
  }
  if (carry) chars.unshift('1')
  return chars.join('')
}

/**
 * 获取小数位长度
 * @group String
 * @param {unknown} str 任意值
 * @param {number} n 小数位长度
 * @returns {number}
 */
export const getDecimalLength = (str: unknown, n?: number): number => {
  const parts = parseNumberParts(str)
  if (!parts) return 0
  return isDefined(n) && isValidNumber(n) && n >= 0 ? Math.floor(n) : parts.decimalPart.length
}

// 将 hash 查询串中多余的 ? 视为参数分隔符；若 ? 前紧邻的参数值以协议开头（如 redirect=http://a.com?x=1）则保留原始 ?
const normalizeHashQuery = (raw: string): string => {
  const parts = raw.split('?')
  let result = parts[0]
  for (let index = 1; index < parts.length; index++) {
    // 当前参数段：最后一个分隔符之后的内容
    const currentSegment = result.slice(result.lastIndexOf('&') + 1)
    const valueIndex = currentSegment.indexOf('=')
    const value = valueIndex === -1 ? '' : currentSegment.slice(valueIndex + 1)
    result += /^https?:\/\//i.test(value) ? '?' : '&'
    result += parts[index]
  }
  return result
}

/**
 * 获取当前页面 URL 的查询参数并返回一个对象。
 * @group String
 * @param {string} [url] 可选地址；不传时默认读取当前页面 URL
 * @returns {PlainObject} 查询参数对象，键为参数名，值为参数值
 */
export const getQueryParams = (url?: string): PlainObject => {
  const isBrowser = typeof window !== 'undefined' && !!window.location
  const targetUrl = url ?? (isBrowser ? window.location.href : '')
  const queryObj: PlainObject = {}
  if (!targetUrl) return queryObj

  let parsedUrl: URL
  try {
    parsedUrl = new URL(targetUrl, isBrowser ? window.location.origin : 'http://localhost')
  } catch {
    return queryObj
  }

  const queryString = parsedUrl.search.startsWith('?') ? parsedUrl.search.substring(1) : parsedUrl.search
  const params = new URLSearchParams(queryString)

  params.forEach((value, key) => {
    queryObj[key] = value
  })

  const hashIndex = parsedUrl.hash.indexOf('?')
  if (hashIndex !== -1) {
    // 兼容 hash 查询串中出现多余 ? 的异常地址，将其视作参数分隔符（值内的协议地址除外）
    const hashQuery = normalizeHashQuery(parsedUrl.hash.slice(hashIndex + 1))
    const hashParams = new URLSearchParams(hashQuery)
    hashParams.forEach((value, key) => {
      queryObj[key] = value
    })
  }

  return queryObj
}

/**
 * 获取当前页面 URL 中指定 Key 的值
 * @group String
 * @param {string} key 指定 Key
 * @param {string} [url] 可选地址；不传时默认读取当前页面 URL
 * @returns {string} 查询参数值
 */
export const getQueryParamsByKey = (key: string, url?: string): string => {
  const value = getQueryParams(url)[key]
  return typeof value === 'string' ? value : ''
}

/**
 * 获取 URL 查询参数（已废弃别名，等价于 getQueryParams）
 * @group String
 * @deprecated 请使用 getQueryParams
 * @param {string} [url] 可选地址；不传时默认读取当前页面 URL
 * @returns {PlainObject} 查询参数对象
 */
export const getUrlParams = (url?: string): PlainObject => getQueryParams(url)

/**
 * 获取 URL 中指定 Key 的值（已废弃别名，等价于 getQueryParamsByKey）
 * @group String
 * @deprecated 请使用 getQueryParamsByKey
 * @param {string} url 地址
 * @param {string} key 参数
 * @returns {string} 查询参数值
 */
export const getUrlParamsByKey = (url: string, key: string): string => getQueryParamsByKey(key, url)

/**
 * 四舍五入
 * 超出可处理范围（科学计数法指数绝对值 > 1000、小数位长度 > 1000）按非法输入返回 ''
 * @group String
 * @param {unknown} value 需四舍五入的数值
 * @param {number | undefined} limit 小数位长度
 * @returns {string} 四舍五入后的结果
 */
export const roundNumber = (value: unknown, limit?: number): string => {
  const parts = parseNumberParts(value)
  if (!parts) return ''
  if (isDefined(limit) && (!isValidNumber(limit) || !Number.isInteger(limit) || limit < 0 || limit > MAX_DECIMAL_LIMIT))
    return ''

  const decimalLimit = isDefined(limit) ? limit : parts.decimalPart.length
  const { negative, intPart, decimalPart } = parts
  let resultInt = intPart
  let resultDec = ''

  if (decimalLimit === 0) {
    // limit=0 直接对整数部分四舍五入
    if ((decimalPart[0] || '0') >= '5') resultInt = incrementDigits(intPart)
  } else {
    // 补齐小数部分并截取需要保留的位数
    const preservedDecimals = decimalPart.padEnd(decimalLimit, '0').slice(0, decimalLimit)
    const nextDecimal = decimalPart[decimalLimit] || '0'
    resultDec = nextDecimal >= '5' ? incrementDigits(preservedDecimals) : preservedDecimals
    // 处理进位到整数部分
    if (resultDec.length > decimalLimit) {
      resultInt = incrementDigits(intPart)
      resultDec = resultDec.slice(-decimalLimit)
    }
  }

  // 避免出现 -0 / -0.00
  const isZero = /^0+$/.test(resultInt) && /^0*$/.test(resultDec)
  const sign = negative && !isZero ? '-' : ''
  return decimalLimit === 0 ? sign + resultInt : sign + resultInt + '.' + resultDec
}

/**
 * 金额格式化
 * @group String
 * @param {unknown} value 需金额格式化的数值
 * @param {number | undefined} limit 小数位长度
 * @param {string} defaultValue 无效值的默认返回
 * @returns {string} 金额格式化后的结果
 */
export const currency = (value: unknown, limit?: number, defaultValue: string = ''): string => {
  const rounded = roundNumber(value, limit)
  if (rounded === '') return defaultValue
  const regex = /\B(?=(?:\d{3})+$)/g
  const isDecimal = rounded.indexOf('.') > -1
  const [intPart, decimalPart = ''] = rounded.split('.')
  return intPart.replace(regex, ',') + (isDecimal ? '.' + decimalPart : '')
}
