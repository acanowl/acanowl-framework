import { describe, expect, test } from 'vitest'

import { createConfig, createConfigList, flattenArray, reducify, reducify2obj } from '../../src'

describe('reducify', () => {
  test('累加数组', () => {
    expect(reducify([1, 2, 3], (sum: number, value: unknown) => sum + Number(value), 0)).toBe(6)
  })
})

describe('reducify2obj', () => {
  test('键值对数组转对象', () => {
    expect(
      reducify2obj([
        ['a', 1],
        ['b', 2]
      ])
    ).toEqual({ a: 1, b: 2 })
  })
})

describe('createConfig', () => {
  test('元组生成 label 与 prop', () => {
    expect(createConfig(['姓名', 'name'])).toEqual({ label: '姓名', prop: 'name' })
  })

  test('函数值会被调用', () => {
    const config = createConfig([() => '动态名称', 'name'])
    expect(config).toEqual({ label: '动态名称', prop: 'name' })
  })

  test('单列自定义配置优先于 commonOptions', () => {
    expect(createConfig(['姓名', 'name', { a: 'custom', b: 'xx' }], { a: 'common', c: 'xx', d: 'xx' })).toEqual({
      label: '姓名',
      prop: 'name',
      a: 'custom',
      b: 'xx',
      c: 'xx',
      d: 'xx'
    })
  })

  test('commonOptions 不覆盖元组生成的 label/prop', () => {
    expect(createConfig(['姓名', 'name'], { label: '通用label', prop: '通用prop', classify: 'common' })).toEqual({
      label: '姓名',
      prop: 'name',
      classify: 'common'
    })
  })
})

describe('createConfigList', () => {
  test('批量生成配置', () => {
    expect(
      createConfigList([
        ['姓名', 'name'],
        ['年龄', 'age']
      ])
    ).toEqual([
      { label: '姓名', prop: 'name' },
      { label: '年龄', prop: 'age' }
    ])
  })

  test('commonOptions 作为默认值，单列可覆盖', () => {
    const list = createConfigList(
      [
        ['股东代码', 'stockAccount', { classify: 'text-gold' }],
        ['行权代码', 'stockCode']
      ],
      { classify: 'text-title', labelClassify: 'label' }
    )
    expect(list).toEqual([
      { label: '股东代码', prop: 'stockAccount', classify: 'text-gold', labelClassify: 'label' },
      { label: '行权代码', prop: 'stockCode', classify: 'text-title', labelClassify: 'label' }
    ])
  })
})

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
  test('用例4-深层嵌套不栈溢出', () => {
    let value: unknown[] = [1]
    for (let i = 0; i < 20000; i++) value = [value]
    expect(flattenArray(value)).toEqual([1])
  })
  test('用例5-稀疏数组', () => {
    const value: unknown[] = new Array(3)
    value[0] = 1
    const nested: unknown[] = new Array(3)
    nested[0] = 2
    nested[2] = 3
    value[2] = nested
    expect(flattenArray(value)).toEqual([1, 2, 3])
  })
})
