import { describe, expect, test } from 'vitest'

import { parseVersions } from './version'

describe('parseVersions', () => {
  test('解析 JSON 版本数组', () => {
    expect(parseVersions('["1.0.0", "2.1.3"]')).toEqual(['1.0.0', '2.1.3'])
  })

  test('解析逗号分隔文本', () => {
    expect(parseVersions("['1.0.0', '1.1.0']")).toEqual(['1.0.0', '1.1.0'])
  })

  test('空输出', () => {
    expect(parseVersions('  ')).toEqual([])
  })
})
