import { isString, isValidDate, isValidNumber } from '../valid'

// 时间格式化 token 字符：y 年 / M 月 / d 日 / H 时（24 小时制）/ h 时（同 H）/ m 分 / s 秒 / q 季度 / S 毫秒
const DATE_TOKEN_CHARS = 'yMdhHmsqS'

// 单个 token 的格式化结果：除 y、S 外，重复书写 token 表示补零到对应长度
const formatDateToken = (date: Date, char: string, length: number): string => {
  if (char === 'y') {
    const year = String(date.getFullYear())
    // 年份不足 token 长度时原样返回（不补零），超出时截取末位
    return length >= year.length ? year : year.slice(-length)
  }
  if (char === 'S') {
    const milliseconds = date.getMilliseconds()
    // 单个 S 输出原始毫秒数；SS / SSS 使用 3 位毫秒串按 token 长度截取
    return length === 1 ? String(milliseconds) : String(milliseconds).padStart(3, '0').slice(0, length)
  }
  const quarter = 3
  const tokens: { [key: string]: number } = {
    M: date.getMonth() + 1, // 月份
    d: date.getDate(), // 日
    H: date.getHours(), // 小时（24 小时制）
    h: date.getHours(), // 小时（兼容旧版：同样返回 24 小时制小时数）
    m: date.getMinutes(), // 分
    s: date.getSeconds(), // 秒
    q: Math.floor((date.getMonth() + quarter) / quarter) // 季度
  }
  const value = tokens[char]
  return length === 1 ? String(value) : String(value).padStart(length, '0')
}

/**
 * 时间格式化
 * @group Date
 * @param {Date} date 时间对象
 * @param {string} fmt 时间字符串格式，支持的 token：
 * - `yyyy` 年、`MM` 月、`dd` 日、`HH` 时（24 小时制）、`hh` 时（同 HH）、`mm` 分、`ss` 秒、`q` 季度、`S` 毫秒
 * - 除 `y` / `S` 外，重复书写 token 表示补零到对应长度（如 `MMM` → `001`）
 * - `S`：单个 `S` 输出原始毫秒数，`SS` 取 3 位毫秒串前 2 位，`SSS` 输出完整 3 位毫秒
 * - 含 token 字符的字面量需用 `[]` 包裹转义，如 `[AM]`、`[year]`
 * @returns {string}
 * @example
 * ```更多示例```
 * {@include ../../../../docs/test/utils/date/dateFormat.md}
 */
export const dateFormat = (date: Date, fmt: string = 'yyyy-MM-dd'): string => {
  // 非有效时间对象 返回''
  if (!isValidDate(date)) return ''

  const d = new Date(date)
  let result = ''
  let index = 0
  while (index < fmt.length) {
    const char = fmt[index]
    // [] 包裹的字面量原样输出，用于转义 token 字符
    if (char === '[') {
      const end = fmt.indexOf(']', index + 1)
      if (end !== -1) {
        result += fmt.slice(index + 1, end)
        index = end + 1
        continue
      }
    }
    if (!DATE_TOKEN_CHARS.includes(char)) {
      result += char
      index++
      continue
    }
    let end = index + 1
    while (end < fmt.length && fmt[end] === char) end++
    result += formatDateToken(d, char, end - index)
    index = end
  }
  return result
}

/**
 * 格式化日期分隔符
 * @group Date
 * @param {string} date
 * @returns 'yyyy/MM/dd'
 * @example
 * ```更多示例```
 * {@include ../../../../docs/test/utils/date/formatDateSeparator.md}
 */
export const formatDateSeparator = (date: string) => date.replace(/-/g, '/')

/**
 * 格式化 yyyyMMdd 或 yyyyMMddhhmmss 格式日期字符串
 * @group Date
 * @param {string} dateString
 * @returns {Date | null}
 * @example
 * ```更多示例```
 * {@include ../../../../docs/test/utils/date/parseDateStringWithTime.md}
 */
export const parseDateStringWithTime = (dateString: string = ''): Date | null => {
  const dateRegex = /(\d{4})(\d{2})(\d{2})(?:(\d{2})(\d{2})(\d{2}))?/
  // 匹配第一个日期字符串
  const match = dateString.match(dateRegex)
  if (!match) return null
  const [, year, month, day, hours, minutes, seconds] = match
  const y = Number(year)
  const m = Number(month)
  const d = Number(day)
  const hh = Number(hours || 0)
  const mm = Number(minutes || 0)
  const ss = Number(seconds || 0)
  if (m < 1 || m > 12 || d < 1 || d > 31 || hh > 23 || mm > 59 || ss > 59) return null
  const date = new Date(y, m - 1, d, hh, mm, ss)
  // 校验是否发生日期自动进位（如 2 月 30 日）
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null
  return date
}

const toTimestampMs = (value: string | number): number | null => {
  const str = String(value)
  if (!/^\d+$/.test(str)) return null
  if (str.length === 10) return Number(str) * 1000 // 秒级时间戳
  if (str.length === 13) return Number(str) // 毫秒级时间戳
  return null
}

const pad2 = (value: string): string => value.padStart(2, '0')

// 将 yyyy-M-d / yyyy/M/d（可带 h:mm[:ss[.SSS]]）归一化为 yyyyMMdd[hhmmss]，无法识别时返回 null
const normalizeSeparatedDate = (value: string): string | null => {
  const match = value
    .trim()
    .match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2})(?:\.\d+)?)?)?$/)
  if (!match) return null
  const [, year, month, day, hours, minutes, seconds] = match
  const datePart = year + pad2(month) + pad2(day)
  if (hours === undefined) return datePart
  return datePart + pad2(hours) + pad2(minutes) + pad2(seconds ?? '0')
}

/**
 * 判断是否是时间戳（10 位秒级或 13 位毫秒级）
 * @param {unknown} value 时间戳
 * @returns {boolean}
 */
export const isTimestamp = (value: unknown): boolean => {
  if (typeof value !== 'number' && typeof value !== 'string') return false
  const ms = toTimestampMs(value)
  return ms !== null && isValidDate(new Date(ms))
}

export type UniversalTimeType = Date | number | string | null
/**
 * 通用时间格式化方法
 * @group Date
 * @param {UniversalTimeType} value 允许时间对象、时间字符串、时间戳
 * @param {string} fmt 时间字符串格式
 * @param {string} placeholder 占位符
 * @returns {string}
 * @example
 * ```更多示例```
 * {@include ../../../../docs/test/utils/date/formatDate.md}
 */
export const formatDate = (value: UniversalTimeType, fmt: string = 'yyyy-MM-dd', placeholder: string = ''): string => {
  if (value === null || value === undefined || value === '') return placeholder

  // 判断是否是有效时间对象
  let date: Date | number | string = value
  if (isValidNumber(value)) {
    const timestampMs = toTimestampMs(value)
    date = timestampMs !== null ? new Date(timestampMs) : new Date(value)
  } else if (isString(value)) {
    const timestampMs = toTimestampMs(value)
    if (timestampMs !== null) {
      // 字符串时间戳
      date = new Date(timestampMs)
    } else if (/^\d+$/.test(value)) {
      // 纯数字字符串仅支持 yyyyMMdd / yyyyMMddhhmmss 格式
      date = parseDateStringWithTime(value) ?? new Date(NaN)
    } else {
      // 过滤 - => /
      const stringDate = formatDateSeparator(value)
      // yyyy-M-d / yyyy/M/d 先归一化为 yyyyMMdd[hhmmss] 再做严格校验，避免 new Date 自动进位
      const normalized = normalizeSeparatedDate(value)
      if (normalized !== null) {
        date = parseDateStringWithTime(normalized) ?? new Date(NaN)
      } else {
        // 格式化 yyyyMMdd 或 yyyyMMddhhmmss 格式日期字符串
        const parseDate = parseDateStringWithTime(stringDate)
        date = parseDate || new Date(stringDate)
      }
    }
  }
  // 判断是否是有效时间对象
  return isValidDate(date) ? dateFormat(date, fmt) : placeholder
}
