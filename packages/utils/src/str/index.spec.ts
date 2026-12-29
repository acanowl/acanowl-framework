import { describe, expect, test } from 'vitest'

import {
  currency,
  getDecimalLength,
  getQueryParams,
  getQueryParamsByKey,
  getUrlParams,
  getUrlParamsByKey,
  roundNumber
} from '../../src'

describe('getDecimalLength', () => {
  test('用例1-数字', () => {
    const value = 12.334
    expect(getDecimalLength(value)).toBe(3)
  })
  test('用例2-数字', () => {
    const value = 12.3
    expect(getDecimalLength(value, 2)).toBe(2)
  })
  test('用例3-字符串', () => {
    const value = '12.345'
    expect(getDecimalLength(value, 1)).toBe(1)
  })
  test('用例4-null', () => {
    const value = null
    expect(getDecimalLength(value, 3)).toBe(0)
  })
  test('用例5-NaN', () => {
    const value = NaN
    expect(getDecimalLength(value, 3)).toBe(0)
  })
  test('用例6-无效字符串', () => {
    const value = ''
    expect(getDecimalLength(value, 3)).toBe(0)
  })
  test('用例7-空格', () => {
    const value = ''
    expect(getDecimalLength(value, 3)).toBe(0)
  })
  test('用例8-科学计数法', () => {
    expect(getDecimalLength(1e-7)).toBe(7)
  })
})

describe('getQueryParams', () => {
  test('用例1-无参数', () => {
    const value = 'https://example.com/'
    expect(getQueryParams(value)).toEqual({})
  })
  test('用例2-hash模式', () => {
    const value = 'https://example.com/#/list?page=1&size=10'
    expect(getQueryParams(value)).toEqual({ page: '1', size: '10' })
  })
  test('用例3-history模式', () => {
    const value = 'https://example.com/list?page=1&size=10'
    expect(getQueryParams(value)).toEqual({ page: '1', size: '10' })
  })
  test('用例4-异常地址', () => {
    const value = 'https://example.com/#/list?page=1&size=10?sort=id&test&filter='
    expect(getQueryParams(value)).toEqual({ page: '1', size: '10', sort: 'id', test: '', filter: '' })
  })
  test('用例5-非法地址', () => {
    expect(getQueryParams('http://[bad')).toEqual({})
  })
  test('用例6-hash 参数值内的 ? 不被拆分为参数', () => {
    const value = 'https://example.com/#/list?redirect=http://a.com?x=1'
    expect(getQueryParams(value)).toEqual({ redirect: 'http://a.com?x=1' })
  })
  test('用例7-hash 参数值内含协议地址且带其他参数', () => {
    const value = 'https://example.com/#/list?page=1&redirect=https://a.com/p?x=1&size=10'
    expect(getQueryParams(value)).toEqual({ page: '1', redirect: 'https://a.com/p?x=1', size: '10' })
  })
  test('用例8-编码后的 %3F 不受影响', () => {
    const value = 'https://example.com/#/list?redirect=http%3A%2F%2Fa.com%3Fx%3D1'
    expect(getQueryParams(value)).toEqual({ redirect: 'http://a.com?x=1' })
  })
})

describe('getQueryParamsByKey', () => {
  test('用例1-无参数', () => {
    expect(getQueryParamsByKey('page', 'https://example.com/')).toBe('')
  })
  test('用例2-有效key', () => {
    expect(getQueryParamsByKey('page', 'https://example.com/#/list?page=1&size=10')).toBe('1')
  })
  test('用例3-无效key', () => {
    expect(getQueryParamsByKey('sort', 'https://example.com/list?page=1&size=10')).toBe('')
  })
})

describe('getUrlParams', () => {
  test('废弃别名等价于 getQueryParams', () => {
    const value = 'https://example.com/list?page=1&size=10'
    expect(getUrlParams(value)).toEqual(getQueryParams(value))
    expect(getUrlParams(value)).toEqual({ page: '1', size: '10' })
  })
})

describe('getUrlParamsByKey', () => {
  test('用例1-无参数', () => {
    const value = 'https://example.com/'
    expect(getUrlParamsByKey(value, 'page')).toBe('')
  })
  test('用例2-有效key', () => {
    const value = 'https://example.com/#/list?page=1&size=10'
    expect(getUrlParamsByKey(value, 'page')).toBe('1')
  })
  test('用例3-无效key', () => {
    const value = 'https://example.com/list?page=1&size=10'
    expect(getUrlParamsByKey(value, 'sort')).toBe('')
  })
  test('用例4-异常地址', () => {
    const value = 'https://example.com/#/list?page=1&size=10?sort=id&test&filter='
    expect(getUrlParamsByKey(value, 'sort')).toBe('id')
  })
})

describe('roundNumber', () => {
  test('用例1-无小数位', () => {
    const value: string = '0.495'
    expect(roundNumber(value)).toBe('0.495')
  })
  test('用例2-小数位长度为0', () => {
    const value: string = '10.50'
    expect(roundNumber(value, 0)).toBe('11')
  })
  test('用例3-数字、小数位长度为2', () => {
    const value: number = 0.495
    expect(roundNumber(value, 2)).toBe('0.50')
  })
  test('用例4-负数、数字、小数位长度为2', () => {
    const value: number = -10203040.495
    expect(roundNumber(value, 2)).toBe('-10203040.50')
  })
  test('用例5-小数位长度为4', () => {
    const value: string = '0.495'
    expect(roundNumber(value, 4)).toBe('0.4950')
  })
  test('用例6-小数位长度为0', () => {
    const value: number = 43.59
    expect(roundNumber(value, 0)).toBe('44')
  })
  test('用例7-无效数据', () => {
    const value = null
    expect(roundNumber(value, 3)).toBe('')
  })
  test('用例8-负数舍入为0不出现-0', () => {
    expect(roundNumber(-0.4, 0)).toBe('0')
    expect(roundNumber(-0.004, 2)).toBe('0.00')
  })
  test('用例9-科学计数法', () => {
    expect(roundNumber(1e-7, 2)).toBe('0.00')
    expect(roundNumber(1e21, 0)).toBe('1' + '0'.repeat(21))
  })
  test('用例10-非有限数字与非数字字符串', () => {
    expect(roundNumber(Infinity, 2)).toBe('')
    expect(roundNumber('abc', 2)).toBe('')
  })
  test('用例11-非法limit', () => {
    expect(roundNumber(123.456, -1)).toBe('')
    expect(roundNumber(123.456, 1.5)).toBe('')
  })
  test('用例12-进位到整数', () => {
    expect(roundNumber('0.995', 2)).toBe('1.00')
  })
  test('用例13-极大指数不抛 RangeError', () => {
    expect(() => roundNumber('1e999999999', 2)).not.toThrow()
    expect(roundNumber('1e999999999', 2)).toBe('')
    expect(roundNumber('1e-999999999', 2)).toBe('')
    expect(roundNumber('1e-1001', 2)).toBe('')
  })
  test('用例14-极大 limit 视为非法', () => {
    expect(() => roundNumber('1.23', 1e9)).not.toThrow()
    expect(roundNumber('1.23', 1e9)).toBe('')
    expect(roundNumber('1.23', 1001)).toBe('')
    expect(roundNumber('1.23', 1000).length).toBe(1002)
  })
  test('用例15-指数在允许范围内仍可展开', () => {
    expect(roundNumber('1e-7', 8)).toBe('0.00000010')
    expect(roundNumber('1e3', 0)).toBe('1000')
  })
})

describe('currency', () => {
  test('用例1-无小数位', () => {
    const value: string = '10000.495'
    expect(currency(value)).toBe('10,000.495')
  })
  test('用例2-小数位长度为0', () => {
    const value: string = '10000.495'
    expect(currency(value, 0)).toBe('10,000')
  })
  test('用例3-负数、小数位长度为2', () => {
    const value: number = -10203040.495
    expect(currency(value, 2)).toBe('-10,203,040.50')
  })
  test('用例4-负数舍入为0', () => {
    expect(currency(-0.4, 0)).toBe('0')
  })
  test('用例5-非法字符串与Infinity', () => {
    expect(currency('1,000')).toBe('')
    expect(currency(Infinity)).toBe('')
  })
  test('用例6-默认值', () => {
    expect(currency(null, 2, '--')).toBe('--')
  })
})
