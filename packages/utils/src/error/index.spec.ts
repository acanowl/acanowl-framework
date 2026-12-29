import { describe, expect, test } from 'vitest'

import { errorCatch } from '../../src'

describe('errorCatch', () => {
  test('Error 对象', () => {
    expect(errorCatch(new TypeError('bad'))).toBe('TypeError：bad')
  })

  test('普通对象取 message / errMsg', () => {
    expect(errorCatch({ message: 'x' })).toBe('x')
    expect(errorCatch({ errMsg: 'y' })).toBe('y')
  })

  test('其他类型原样返回', () => {
    expect(errorCatch('oops')).toBe('oops')
    expect(errorCatch(null)).toBe(null)
  })
})
