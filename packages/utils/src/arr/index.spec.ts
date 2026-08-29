import { describe, expect, test } from 'vitest'

import { createConfig, createConfigList, flattenArray, reducify, reducify2obj } from '../../dist'

describe('flattenArray', () => {
  test('用例1-空数组', () => {
    const value: unknown[] = []
    expect(flattenArray(value)).toEqual([])
  })
  test('用例2-三维数组', () => {
    const value = [
      [1, 2, [7, 8]],
      [[9, '10'], 3, 4],
      [5, 6]
    ]
    expect(flattenArray(value)).toEqual([1, 2, 7, 8, 9, '10', 3, 4, 5, 6])
  })
  test('用例3-递归数组', () => {
    const value = [1, [2, [3, [4, [5, [6, [7, ['8']]]]]]]]
    expect(flattenArray(value)).toEqual([1, 2, 3, 4, 5, 6, 7, '8'])
  })
})

describe('array config helpers', () => {
  test('reducify', () => {
    expect(reducify([1, 2, 3], (sum: number, value: number) => sum + value, 0)).toBe(6)
  })

  test('reducify2obj', () => {
    expect(reducify2obj([['a', 1], ['b', 2]])).toEqual({ a: 1, b: 2 })
  })

  test('createConfig', () => {
    expect(createConfig(['姓名', 'name'])).toEqual({ label: '姓名', prop: 'name' })
  })

  test('createConfigList', () => {
    expect(createConfigList([['姓名', 'name'], ['年龄', 'age']])).toEqual([
      { label: '姓名', prop: 'name' },
      { label: '年龄', prop: 'age' }
    ])
  })
})
