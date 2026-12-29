import type { ConfigItem, ConfigList, ConfigObject, PlainObject } from '@acanowl/types'
import { isArray, isFunction, isPlainObject } from '../valid'

export type FlatArray<T> = T extends (infer U)[] ? FlatArray<U> : T

export type ReduceFn<T> = (accumulator: T, value: unknown, index: number) => T

/**
 * 数组转换
 * @group Array
 * @param {Array<unknown>} arr 数组
 * @param {ReduceFn<T>} fn 转换函数
 * @param {T} initedValue 默认值
 * @returns {T}
 * @example
 * ```更多示例```
 * {@include ../../../../docs/test/utils/arr/reducify.md}
 */
export const reducify = <T>(arr: Array<unknown>, fn: ReduceFn<T>, initedValue: T): T =>
  arr.reduce<T>((x, y, index) => fn(x, y, index), initedValue)

export type Reducify2ObjFn = (value: unknown, index: number) => PlainObject

/**
 * 数组转换对象
 * @group Array
 * @param {Array<unknown>} arr 数组
 * @param {Reducify2ObjFn} fn 转换函数
 * @param {PlainObject} initedValue 默认值
 * @returns {PlainObject}
 * @example
 * ```更多示例```
 * {@include ../../../../docs/test/utils/arr/reducify2obj.md}
 */
export const reducify2obj = (
  arr: Array<unknown>,
  fn: Reducify2ObjFn = (y: unknown) => {
    const pair = y as Array<unknown>
    return { [String(pair[0])]: pair[1] }
  },
  initedValue: PlainObject = {}
): PlainObject => reducify(arr, (x: PlainObject, y: unknown, index: number) => ({ ...x, ...fn(y, index) }), initedValue)

/**
 * 生成配置
 * @group ArrayConfig
 * @param {ConfigItem} item 配置
 * @param {[string, string]} keyList 转换key列表
 * @param {PlainObject} commonOptions 通用配置
 * @returns {T}
 * @example
 * ```更多示例```
 * {@include ../../../../docs/test/utils/arr/createConfig.md}
 */
export const createConfig = <T = ConfigObject>(
  item: ConfigItem,
  keyList: [string, string] = ['label', 'prop'],
  commonOptions: PlainObject = {}
): T => {
  const extraItem = item[keyList.length]
  const resolveValue = (value: unknown) => (isFunction(value) ? value() : value)
  const config: PlainObject = {}
  keyList.forEach((key, index) => {
    config[key] = resolveValue(item[index])
  })
  return {
    ...config,
    ...(isPlainObject(extraItem) ? extraItem : {}),
    ...commonOptions
  } as T
}

/**
 * 生成列表配置
 * @group ArrayConfig
 * @param {ConfigList} arr 配置列表
 * @param {[string, string]} keyList 转换key列表
 * @param {PlainObject} commonOptions 通用配置
 * @returns {ConfigObject<T>[]}
 * @example
 * ```更多示例```
 * {@include ../../../../docs/test/utils/arr/createConfigList.md}
 */
export const createConfigList = <T = Record<string, unknown>>(
  arr: ConfigList,
  keyList: [string, string] = ['label', 'prop'],
  commonOptions: PlainObject = {}
): ConfigObject<T>[] => arr.map((item) => createConfig<ConfigObject<T>>(item, keyList, commonOptions))

/**
 * 数组扁平化（迭代实现，避免深层嵌套导致栈溢出）
 * @group Array
 * @param {Array<unknown>} value 数组
 * @returns {Array<unknown>}
 * @example
 * ```更多示例```
 * {@include ../../../../docs/test/utils/arr/flattenArray.md}
 */
export const flattenArray = <T>(value: T[]): FlatArray<T>[] => {
  const result: FlatArray<T>[] = []
  const stack: unknown[] = []
  const pushItems = (arr: unknown[]) => {
    for (let index = arr.length - 1; index >= 0; index--) {
      // 跳过稀疏数组空位
      if (index in arr) stack.push(arr[index])
    }
  }
  pushItems(value)
  while (stack.length) {
    const item = stack.pop()
    if (isArray(item)) {
      pushItems(item)
    } else {
      result.push(item as FlatArray<T>)
    }
  }
  return result
}
