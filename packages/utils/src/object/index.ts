import type { PlainObject } from '@acanowl/types'
import { isArray, isDefined, isPlainObject } from '../valid'

const cloneValue = (value: unknown, seen: WeakMap<object, unknown>): unknown => {
  // 如果 value 不是对象或数组，直接返回
  if (value === null || typeof value !== 'object') return value
  // 处理循环引用
  if (seen.has(value)) return seen.get(value)
  // 处理日期对象
  if (value instanceof Date) return new Date(value.getTime())
  // 处理正则表达式
  if (value instanceof RegExp) return new RegExp(value.source, value.flags)
  // 处理 Map
  if (value instanceof Map) {
    const mapCopy = new Map<unknown, unknown>()
    seen.set(value, mapCopy)
    value.forEach((item, key) => {
      mapCopy.set(cloneValue(key, seen), cloneValue(item, seen))
    })
    return mapCopy
  }
  // 处理 Set
  if (value instanceof Set) {
    const setCopy = new Set<unknown>()
    seen.set(value, setCopy)
    value.forEach((item) => {
      setCopy.add(cloneValue(item, seen))
    })
    return setCopy
  }
  // 处理 Buffer（Node 环境），避免 new Buffer 的弃用告警；浏览器环境无 Buffer 时跳过
  if (typeof Buffer !== 'undefined' && typeof Buffer.isBuffer === 'function' && Buffer.isBuffer(value)) {
    return Buffer.from(value)
  }
  // 处理 ArrayBuffer / TypedArray / DataView
  if (value instanceof ArrayBuffer) return value.slice(0)
  if (ArrayBuffer.isView(value)) {
    if (value instanceof DataView) {
      return new DataView(value.buffer.slice(0), value.byteOffset, value.byteLength)
    }
    const TypedArrayCtor = value.constructor as new (source: never) => unknown
    return new TypedArrayCtor(value as never)
  }
  // 处理数组（forEach 会跳过稀疏空位，保留稀疏结构）
  if (Array.isArray(value)) {
    const arrayCopy: unknown[] = []
    seen.set(value, arrayCopy)
    value.forEach((item, index) => {
      arrayCopy[index] = cloneValue(item, seen)
    })
    // forEach 会跳过后置空位，需显式还原 length
    arrayCopy.length = value.length
    return arrayCopy
  }
  // 处理对象：保留原型，仅复制自身可枚举属性（含 Symbol），避免 __proto__ 赋值污染原型
  const objCopy = Object.create(Object.getPrototypeOf(value))
  seen.set(value, objCopy)
  for (const key of Reflect.ownKeys(value)) {
    if (Object.prototype.propertyIsEnumerable.call(value, key)) {
      Object.defineProperty(objCopy, key, {
        value: cloneValue((value as Record<PropertyKey, unknown>)[key], seen),
        enumerable: true,
        writable: true,
        configurable: true
      })
    }
  }
  return objCopy
}

/**
 * 深度克隆
 * @group Object
 * @param {T} obj 要克隆的对象
 * @returns {T} 克隆后的对象
 * @example
 * ```更多示例```
 * {@include ../../../../docs/test/utils/object/deepClone.md}
 */
export const deepClone = <T>(obj: T): T => cloneValue(obj, new WeakMap()) as T

export type Customizer<T = unknown> = (targetValue: T, sourceValue: T) => T

const mergeValue = (
  target: unknown,
  source: unknown,
  customizer: Customizer | undefined,
  seen: WeakMap<object, unknown>
): unknown => {
  // source 未定义时保留 target，target 未定义时取 source 的克隆值（注意不能按真假值判断，0/false/'' 均为有效值）
  if (!isDefined(source)) return target
  if (!isDefined(target)) return cloneValue(source, seen)
  // 如果 target 和 source 都是对象，进行递归合并
  if (isPlainObject(target) && isPlainObject(source)) {
    if (seen.has(source)) return seen.get(source)
    const result = deepClone(target) as PlainObject
    seen.set(source, result)
    for (const key of Reflect.ownKeys(source)) {
      if (!Object.prototype.propertyIsEnumerable.call(source, key)) continue
      const merged = mergeValue(
        (target as Record<PropertyKey, unknown>)[key],
        (source as Record<PropertyKey, unknown>)[key],
        customizer,
        seen
      )
      // 使用 defineProperty 赋值，避免 __proto__ 等键触发原型 setter
      Object.defineProperty(result, key, {
        value: merged,
        enumerable: true,
        writable: true,
        configurable: true
      })
    }
    return result
  }
  // 如果 target 和 source 都是数组，缺省 customizer 时克隆 source，避免与 source 共享引用
  if (isArray(target) && isArray(source)) {
    return customizer ? customizer(target, source) : cloneValue(source, seen)
  }
  // 类型不一致或不是同为对象/数组时以 source 为准；source 为对象时返回克隆，避免与 source 共享引用
  return cloneValue(source, seen)
}

/**
 * 深度合并
 * @group Object
 * @param {T} target 目标对象
 * @param {U} source 源对象
 * @param {Customizer} customizer 数组合并自定义函数
 * @returns {T & U} 合并后的对象
 * @example
 * ```更多示例```
 * {@include ../../../../docs/test/utils/object/deepMerge.md}
 */
export const deepMerge = <T, U>(target: T, source: U, customizer?: Customizer): T & U =>
  mergeValue(target, source, customizer, new WeakMap()) as T & U
