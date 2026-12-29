# @acanowl/utils

acanowl-framework 的通用工具函数库，TypeScript 编写、零运行时依赖、同时输出 ESM / CJS / d.ts。

## 安装

```sh
pnpm add @acanowl/utils
```

## 模块

| 模块     | 说明                                                                                                                                                      |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `arr`    | `reducify`、`reducify2obj`、`createConfig`、`createConfigList`、`flattenArray`，以及配置类型 `ConfigItem` / `ConfigList` / `ConfigObject` / `ConfigLabel` |
| `date`   | `dateFormat`、`formatDate`、`formatDateSeparator`、`parseDateStringWithTime`、`isTimestamp`                                                               |
| `object` | `deepClone`、`deepMerge`                                                                                                                                  |
| `str`    | `getQueryParams`、`getQueryParamsByKey`、`roundNumber`、`currency`、`getDecimalLength`                                                                    |
| `valid`  | `getObjectType` 及一组 `is*` / `isValid*` 类型守卫                                                                                                        |
| `error`  | `errorCatch` 错误信息提取                                                                                                                                 |

## 使用示例

```ts
import { createConfigList, currency, dateFormat, deepMerge, isValidNumber } from '@acanowl/utils'

createConfigList(
  [
    ['股东代码', 'stockAccount', { classify: 'text-gold' }],
    ['行权代码', 'stockCode']
  ],
  { classify: 'text-title' } // commonOptions：通用默认值，可被单列第三项覆盖
)

dateFormat(new Date(), 'yyyy-MM-dd HH:mm:ss')
currency(-10203040.495, 2) // '-10,203,040.50'
deepMerge({ a: 0 }, { a: { x: 1 } }) // { a: { x: 1 } }，不与 source 共享引用
isValidNumber(Infinity) // false
```

### `createConfig` / `createConfigList` 合并优先级

`commonOptions`（默认值） < 元组生成的 `label` / `prop` < 单列自定义配置（item 第三项）。

## 文档示例自动注入

源码 JSDoc 中不再手写 `@include ../../../../docs/test/...`。`docs/typedoc-plugin.mjs` 在生成文档时会解析本包的 `*.spec.ts`，
把 `describe('函数名', ...)` 下的用例代码与预期结果自动注入到同名导出函数的文档页末尾。

新增示例时只需：

1. 在对应模块的 `*.spec.ts` 中写 `describe('导出的函数名', ...)`；
2. 用例写在 `test(...)` 内；
3. 运行 `pnpm docs:build` 即可在文档中看到示例。

## 开发命令

```sh
pnpm --filter @acanowl/utils build
pnpm --filter @acanowl/utils dev
pnpm --filter @acanowl/utils typecheck
pnpm test
```
