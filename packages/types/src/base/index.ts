/**
 * 字符串或数字
 */
export type StrOrNum = string | number

/**
 * 字符串或数字或布尔值
 */
export type StrOrNumOrBool = StrOrNum | boolean

/**
 * 基本类型
 */
export type BaseType = StrOrNumOrBool | null | undefined | symbol | bigint | object

type AnyFunction = (...args: never[]) => unknown

type BuiltIn = Date | RegExp | Error | Promise<unknown>

/**
 * 深度部分
 * - 基础类型、函数、Date / RegExp / Error / Promise 保持原样
 * - 数组与元组递归处理元素
 * - Map / Set 递归处理键值
 */
export type DeepPartial<T> = T extends AnyFunction | BuiltIn
  ? T
  : T extends ReadonlyMap<infer K, infer V>
  ? Map<DeepPartial<K>, DeepPartial<V>>
  : T extends ReadonlySet<infer U>
  ? Set<DeepPartial<U>>
  : T extends readonly unknown[]
  ? { [P in keyof T]: DeepPartial<T[P]> }
  : T extends object
  ? { [P in keyof T]?: DeepPartial<T[P]> }
  : T

/**
 * 深度只读
 * - 基础类型、函数、Date / RegExp / Error / Promise 保持原样
 * - 数组与元组递归处理元素并保持只读
 * - Map / Set 转为只读集合并递归处理键值
 */
export type DeepReadonly<T> = T extends AnyFunction | BuiltIn
  ? T
  : T extends ReadonlyMap<infer K, infer V>
  ? ReadonlyMap<DeepReadonly<K>, DeepReadonly<V>>
  : T extends ReadonlySet<infer U>
  ? ReadonlySet<DeepReadonly<U>>
  : T extends readonly unknown[]
  ? { readonly [P in keyof T]: DeepReadonly<T[P]> }
  : T extends object
  ? { readonly [P in keyof T]: DeepReadonly<T[P]> }
  : T
