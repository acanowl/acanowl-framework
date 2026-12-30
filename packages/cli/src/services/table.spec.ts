import { describe, expect, test } from 'vitest'

import { formatTable } from './table'

describe('formatTable', () => {
  test('空值返回空字符串', () => {
    expect(formatTable(undefined)).toBe('')
  })

  test('对象转换为键值表格', () => {
    const output = formatTable({ deploy: 'pnpm build && pnpm deploy' })
    expect(output).toContain('deploy')
    expect(output).toContain('pnpm build && pnpm deploy')
  })

  test('数组转换为表格', () => {
    const output = formatTable([
      ['a', 'b'],
      ['c', 'd']
    ])
    expect(output).toContain('a')
    expect(output).toContain('d')
  })
})
