/**
 * 通用函数类型
 */
export type GenFn<In, Out = In> = (v: In) => Out

/**
 * 对象类型
 */
export type PlainObject<T = unknown, K extends string | number | symbol = string> = Record<K, T>

/**
 * 对象列表类型
 */
export type PlainObjectList<T> = Array<PlainObject<T>>

/**
 * 循环函数类型
 */
export type LOOP = (...args: unknown[]) => unknown

/**
 * 配置项类型
 */
export type ConfigItem = [string | LOOP, string, PlainObject?]

/**
 * 配置列表类型
 */
export type ConfigList = Array<ConfigItem>

/**
 * 配置对象类型
 */
export type ConfigObject<T = {}> = PartialObject<{
  label: string | LOOP
  prop: string
} & T>

/**
 * 部分对象类型
 */
export type PartialObject<T> = Partial<PlainObject> & T
