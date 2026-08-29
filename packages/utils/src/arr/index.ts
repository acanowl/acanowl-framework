import type {
  ConfigItem,
  ConfigList,
  ConfigObject,
  PlainObject,
  StrOrNum
} from '@acanowl/types'
import { isArray, isFunction, isPlainObject } from '../valid'

export type FlatArray<T> = T extends (infer U)[] ? FlatArray<U> : T

/**
 * 数组转换
 * @group Array
 * @param {Array<unknown>} arr 数组
 * @param {Function} fn 转换函数
 * @param {PlainObject | Array<unknown> | StrOrNum} initedValue 默认值
 * @returns {T}
 * @example
 * ```更多示例```
 * {@include ../../../../docs/test/utils/arr/reducify.md}
 */
export const reducify = <T>(arr: Array<unknown>, fn: Function, initedValue: T): T =>
  arr.reduce((x, y, index) => fn(x, y, index), initedValue) as T

/**
 * 数组转换对象
 * @group Array
 * @param {Array<unknown>} arr 数组
 * @param {Function} fn 转换函数
 * @param {PlainObject} initedValue 默认值
 * @returns {PlainObject}
 * @example
 * ```更多示例```
 * {@include ../../../../docs/test/utils/arr/reducify2obj.md}
 */
export const reducify2obj = (
  arr: Array<unknown>,
  fn: Function = (y: Array<unknown>, _: number) => ({ [y[0] as StrOrNum]: y[1] }),
  initedValue: PlainObject = {}
) => reducify(arr, (x: typeof initedValue, y: Array<unknown>, index: number) => ({ ...x, ...fn(y, index) }), initedValue)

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
export const createConfig = <T>(item: ConfigItem, keyList: [string, string] = ['label', 'prop'], commonOptions: PlainObject = {}): T => {
  let extraItem: PlainObject = {}

  if (item.length > keyList.length) {
    extraItem = item.slice(keyList.length, keyList.length + 1)[0] as PlainObject
  }

  if (!isPlainObject(extraItem)) {
    extraItem = {}
  }

  return {
    ...reducify2obj(keyList, (key: unknown, index: number) => {
      if (isFunction(key)) {
        const mapper = key as (...args: unknown[]) => unknown
        return { [keyList[index] as StrOrNum]: mapper(item[index]) }
      }
      return { [key as StrOrNum]: item[index] }
    }),
    ...extraItem,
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
export const createConfigList = <T>(
  arr: ConfigList,
  keyList: [string, string] = ['label', 'prop'],
  commonOptions: PlainObject = {}
): ConfigObject<T>[] => arr.map((item) => createConfig(item, keyList, commonOptions))

/**
 * 类型判断
 * @group Array
 * @param {unknown} value
 * @returns {string}
 * @example
 * ```更多示例```
 * {@include ../../../../docs/test/utils/arr/flattenArray.md}
 */
export const flattenArray = <T>(value: T[]): FlatArray<T>[] =>
  value.reduce<FlatArray<T>[]>(
    (arr, val) => arr.concat(isArray(val) ? (flattenArray(val) as FlatArray<T>[]) : (val as FlatArray<T>)),
    []
  )
