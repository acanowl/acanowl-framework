import { describe, expect, test } from 'vitest'
import { deepClone, deepMerge, isArray } from '../../src'

describe('deepClone', () => {
  test('objectValue1', () => {
    const objectValue = { a: 1, b: { c: 2 }, d: [1, 2, 5], e: 'hello' }
    expect(deepClone(objectValue)).toStrictEqual({ a: 1, b: { c: 2 }, d: [1, 2, 5], e: 'hello' })
  })
  test('cloneValue1 === objectValue1', () => {
    const objectValue = { a: 1, b: { c: 2 }, d: [1, 2, 5], e: 'hello' }
    const cloneValue = deepClone(objectValue)
    expect(cloneValue === objectValue).toBe(false)
  })
  test('cloneValue1.b === objectValue1.b', () => {
    const objectValue = { a: 1, b: { c: 2 }, d: [1, 2, 5], e: 'hello' }
    const cloneValue = deepClone(objectValue)
    expect(cloneValue.b === objectValue.b).toBe(false)
  })
  test('循环引用', () => {
    const circular: Record<string, unknown> = { a: 1 }
    circular.self = circular
    const cloned = deepClone(circular)
    expect(cloned).not.toBe(circular)
    expect(cloned.a).toBe(1)
    expect(cloned.self).toBe(cloned)
  })
  test('保留类实例原型', () => {
    class Foo {
      x = 1
      bar() {
        return 2
      }
    }
    const cloned = deepClone(new Foo())
    expect(cloned).toBeInstanceOf(Foo)
    expect(cloned.x).toBe(1)
    expect(cloned.bar()).toBe(2)
  })
  test('复制Symbol键', () => {
    const sym = Symbol('s')
    const value = { [sym]: 1, a: 2 }
    const cloned = deepClone(value)
    expect(cloned[sym]).toBe(1)
    expect(cloned.a).toBe(2)
  })
  test('尾部稀疏空位保留 length', () => {
    const value: unknown[] = [1]
    value.length = 2 // 末尾留一个空位
    expect(value.length).toBe(2)
    const cloned = deepClone(value)
    expect(cloned.length).toBe(2)
    expect(0 in cloned).toBe(true)
    expect(1 in cloned).toBe(false)
  })
  test('Buffer 克隆不走弃用构造', () => {
    const value = Buffer.from([1, 2, 3])
    const cloned = deepClone(value)
    expect(Buffer.isBuffer(cloned)).toBe(true)
    expect(cloned).not.toBe(value)
    expect([...cloned]).toEqual([1, 2, 3])
  })
})

describe('deepMerge', () => {
  test('objectValue2', () => {
    const objectValue = { a: 1, b: { c: 2 }, d: [1, 2, 5], e: 'hello' }
    const objectValue2 = { b: { f: 3 }, d: [1, 4], e: 'world', g: true }
    expect(deepMerge(objectValue, objectValue2)).toStrictEqual({
      a: 1,
      b: { c: 2, f: 3 },
      d: [1, 4],
      e: 'world',
      g: true
    })
  })

  test('objectValue2 concat', () => {
    const objectValue = { a: 1, b: { c: 2 }, d: [1, 2, 5], e: 'hello' }
    const objectValue2 = { b: { f: 3 }, d: [1, 4], e: 'world', g: true }

    const customizer = (targetValue: unknown, sourceValue: unknown) => {
      if (isArray(targetValue) && isArray(sourceValue)) {
        return targetValue.concat(sourceValue)
      }
    }
    expect(deepMerge(objectValue, objectValue2, customizer)).toStrictEqual({
      a: 1,
      b: { c: 2, f: 3 },
      d: [1, 2, 5, 1, 4],
      e: 'world',
      g: true
    })
  })

  test('objectValue2 setCustomizer', () => {
    const objectValue = { a: 1, b: { c: 2 }, d: [1, 2, 5], e: 'hello' }
    const objectValue2 = { b: { f: 3 }, d: [1, 4], e: 'world', g: true }

    const setCustomizer = (targetValue: unknown, sourceValue: unknown) => {
      if (isArray(targetValue) && isArray(sourceValue)) {
        return [...new Set([...targetValue, ...sourceValue])]
      }
    }
    expect(deepMerge(objectValue, objectValue2, setCustomizer)).toStrictEqual({
      a: 1,
      b: { c: 2, f: 3 },
      d: [1, 2, 5, 4],
      e: 'world',
      g: true
    })
  })

  test('假值正确覆盖', () => {
    expect(deepMerge({ a: 1, b: true, c: 'x' }, { a: 0, b: false, c: '' })).toStrictEqual({
      a: 0,
      b: false,
      c: ''
    })
    expect(deepMerge(undefined, 0)).toBe(0)
    expect(deepMerge(1, 0)).toBe(0)
  })

  test('循环引用合并', () => {
    const target: Record<string, unknown> = { a: 1 }
    target.self = target
    const source: Record<string, unknown> = { b: 2 }
    source.self = source
    const merged = deepMerge(target, source) as Record<string, unknown>
    expect(merged.a).toBe(1)
    expect(merged.b).toBe(2)
    expect(merged.self).toBe(merged)

    const sourceOnly: Record<string, unknown> = { a: 1 }
    sourceOnly.self = sourceOnly
    expect(() => deepMerge({}, sourceOnly)).not.toThrow()
  })

  test('__proto__ 键不污染原型', () => {
    const source = JSON.parse('{"__proto__":{"polluted":true}}')
    const result = deepMerge({}, source) as Record<string, unknown>
    expect(result.polluted).toBeUndefined()
    expect(Object.getPrototypeOf(result)).toBe(Object.prototype)
    expect(({} as Record<string, unknown>).polluted).toBeUndefined()
  })

  test('合并结果不与 source 共享引用', () => {
    const source = { a: { x: 1 }, l: [1], d: new Date(0) }
    const result = deepMerge({}, source)
    expect(result.a).not.toBe(source.a)
    expect(result.l).not.toBe(source.l)
    expect(result.d).not.toBe(source.d)
    expect(result.d.getTime()).toBe(0)
    result.a.x = 2
    expect(source.a.x).toBe(1)
  })

  test('类型不一致/顶层原始值的兜底分支不与 source 共享引用', () => {
    const s1 = { a: { x: 1 } }
    const r1 = deepMerge({ a: 0 }, s1) as unknown as { a: { x: number } }
    expect(r1.a).not.toBe(s1.a)
    r1.a.x = 2
    expect(s1.a.x).toBe(1)

    const s2 = { a: [1, 2] }
    const r2 = deepMerge({ a: 1 }, s2) as unknown as { a: number[] }
    expect(r2.a).not.toBe(s2.a)
    r2.a.push(3)
    expect(s2.a).toEqual([1, 2])

    const s3 = { d: new Date(2) }
    const r3 = deepMerge({ d: new Date(1) }, s3) as unknown as { d: Date }
    expect(r3.d).not.toBe(s3.d)
    expect(r3.d.getTime()).toBe(2)
    r3.d.setTime(3)
    expect(s3.d.getTime()).toBe(2)

    const s4 = { a: 1 }
    const r4 = deepMerge(1, s4) as unknown as { a: number }
    expect(r4).not.toBe(s4)
    r4.a = 2
    expect(s4.a).toBe(1)
  })

  test('缺省 customizer 时数组不与 source 共享引用', () => {
    const source = { l: [{ x: 1 }] }
    const target = { l: [] as Array<{ x: number }> }
    const result = deepMerge(target, source)
    expect(result.l).not.toBe(source.l)
    expect(result.l[0]).not.toBe(source.l[0])
    result.l[0].x = 2
    expect(source.l[0].x).toBe(1)
  })

  test('source 仅含循环引用时合并可自洽', () => {
    const source: Record<string, unknown> = { a: { x: 1 } }
    source.self = source
    const result = deepMerge({}, source) as Record<string, unknown>
    expect(result).not.toBe(source)
    expect(result.a).not.toBe(source.a)
    expect(result.self).toBe(result)
  })
})
