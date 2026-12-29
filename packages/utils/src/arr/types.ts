import type { PlainObject } from '@acanowl/types'

/**
 * 配置项标签：字符串或惰性求值函数
 */
export type ConfigLabel = string | (() => string)

/**
 * 配置项：[label, prop, 单列自定义配置?]
 */
export type ConfigItem = [label: ConfigLabel, prop: string, options?: PlainObject]

/**
 * 配置列表
 */
export type ConfigList = Array<ConfigItem>

/**
 * 生成的配置对象：固定包含 label / prop，并合并单列自定义配置与 commonOptions
 */
export type ConfigObject<T = Record<string, unknown>> = {
  label: string
  prop: string
} & T
