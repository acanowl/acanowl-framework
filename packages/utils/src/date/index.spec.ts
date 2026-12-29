import { describe, expect, test } from 'vitest'

import { dateFormat } from '../../src'
describe('dateFormat', () => {
  test('有效时间对象', () => {
    const value = new Date('2024/01/02')
    expect(dateFormat(value)).toBe('2024-01-02')
  })
  test('无效时间对象', () => {
    const value = new Date('error')
    expect(dateFormat(value)).toBe('')
  })
  test('格式化', () => {
    const value = new Date('2024/01/02')
    const fmt: string = 'yyyy年MM月'
    expect(dateFormat(value, fmt)).toBe('2024年01月')
  })
  test('大写HH与毫秒补零', () => {
    const value = new Date(2024, 0, 2, 5, 6, 7, 8)
    expect(dateFormat(value, 'yyyy-MM-dd HH:mm:ss')).toBe('2024-01-02 05:06:07')
    expect(dateFormat(value, 'yyyy-MM-dd HH:mm:ss.SSS')).toBe('2024-01-02 05:06:07.008')
  })
  test('重复token全部替换', () => {
    const value = new Date(2024, 0, 2)
    expect(dateFormat(value, 'yyyy年MM月dd日 yyyy')).toBe('2024年01月02日 2024')
  })
  test('token 字符字面量用 [] 转义', () => {
    const value = new Date(2024, 0, 2, 15, 6)
    expect(dateFormat(value, 'yyyy-MM-dd hh:mm [AM]')).toBe('2024-01-02 15:06 AM')
    expect(dateFormat(value, '[yyyy年]yyyy')).toBe('yyyy年2024')
  })
  test('SS 按 token 长度截取毫秒', () => {
    const value = new Date(2024, 0, 2, 5, 6, 7, 123)
    expect(dateFormat(value, 'ss.S')).toBe('07.123')
    expect(dateFormat(value, 'SS')).toBe('12')
    expect(dateFormat(value, 'SSS')).toBe('123')
    expect(dateFormat(value, 'S')).toBe('123')
  })
  test('毫秒不足 3 位时补零截取', () => {
    const value = new Date(2024, 0, 2, 5, 6, 7, 8)
    expect(dateFormat(value, 'S SS SSS')).toBe('8 00 008')
  })
})

import { formatDateSeparator } from '../../src'
describe('formatDateSeparator', () => {
  test('用例1', () => {
    const value: string = '2024-01-02'
    expect(formatDateSeparator(value)).toBe('2024/01/02')
  })
  test('用例2', () => {
    const value: string = '2024-01-02 12:11:23'
    expect(formatDateSeparator(value)).toBe('2024/01/02 12:11:23')
  })
  test('用例3', () => {
    const value: string = '20240102'
    expect(formatDateSeparator(value)).toBe('20240102')
  })
})

import { parseDateStringWithTime } from '../../src'
describe('parseDateStringWithTime', () => {
  test('用例1', () => {
    const value: string = '20240102'
    expect(parseDateStringWithTime(value)).toStrictEqual(new Date('2024/01/02'))
  })
  test('用例2', () => {
    const value: string = '20240102121123'
    expect(parseDateStringWithTime(value)).toStrictEqual(new Date('2024/01/02 12:11:23'))
  })
  test('用例3', () => {
    const value: string = '2024'
    expect(parseDateStringWithTime(value)).toBe(null)
  })
  test('用例4-非法日期不进位', () => {
    expect(parseDateStringWithTime('20240230')).toBe(null)
    expect(parseDateStringWithTime('20241340')).toBe(null)
  })
})

import { isTimestamp } from '../../src'
describe('isTimestamp', () => {
  test('用例1-字符串时间戳', () => {
    const value: string = '1737440001365'
    expect(isTimestamp(value)).toBe(true)
  })
  test('用例2-时间戳', () => {
    const value: number = 1737440001365
    expect(isTimestamp(value)).toBe(true)
  })
  test('用例3-字符串', () => {
    const value: string = '20240102121123'
    expect(isTimestamp(value)).toBe(false)
  })
  test('用例4-非数字字符串', () => {
    expect(isTimestamp('abc')).toBe(false)
    expect(isTimestamp('-123456789')).toBe(false)
  })
})

import { formatDate } from '../../src'
describe('formatDate', () => {
  test('用例1-字符串', () => {
    const value: string = '20240102121123'
    expect(formatDate(value)).toStrictEqual('2024-01-02')
  })
  test('用例2-字符串格式化', () => {
    const value: string = '20240102121123'
    const fmt: string = 'yyyy年MM月dd日 hh时mm分ss秒'
    expect(formatDate(value, fmt)).toStrictEqual('2024年01月02日 12时11分23秒')
  })
  test('用例3-字符串时间戳', () => {
    const value: string = '1737440001365'
    expect(formatDate(value)).toBe('2025-01-21')
  })
  test('用例4-时间戳', () => {
    const value: number = 1737440001365
    expect(formatDate(value)).toBe('2025-01-21')
  })
  test('用例5-有效时间对象', () => {
    const value = new Date('2024/01/02')
    expect(formatDate(value)).toBe('2024-01-02')
  })
  test('用例6-无效时间对象', () => {
    const value = new Date('error')
    expect(formatDate(value)).toBe('')
  })
  test('用例7-0时间戳不被当作空值', () => {
    expect(formatDate(0)).not.toBe('')
  })
  test('用例8-10位秒级时间戳', () => {
    const ts = new Date(2024, 0, 2, 12, 11, 23).getTime()
    expect(formatDate(Math.floor(ts / 1000), 'yyyy-MM-dd hh:mm:ss')).toBe('2024-01-02 12:11:23')
    expect(formatDate(String(Math.floor(ts / 1000)), 'yyyy-MM-dd hh:mm:ss')).toBe('2024-01-02 12:11:23')
  })
  test('用例9-非法日期与无意义纯数字字符串', () => {
    expect(formatDate('20240230')).toBe('')
    expect(formatDate('123')).toBe('')
    expect(formatDate('0')).toBe('')
  })
  test('用例10-带分隔符的非法日期不进位', () => {
    expect(formatDate('2024-02-30')).toBe('')
    expect(formatDate('2024/02/30')).toBe('')
    expect(formatDate('2024-13-01')).toBe('')
    expect(formatDate('2024-02-30 12:11:23')).toBe('')
    expect(formatDate('2024-02-30 12:11:23', 'yyyy-MM-dd', '--')).toBe('--')
  })
  test('用例11-带分隔符的合法日期', () => {
    expect(formatDate('2024-1-2')).toBe('2024-01-02')
    expect(formatDate('2024/1/2')).toBe('2024-01-02')
    expect(formatDate('2024-01-02 12:11:23', 'yyyy-MM-dd hh:mm:ss')).toBe('2024-01-02 12:11:23')
  })
})
