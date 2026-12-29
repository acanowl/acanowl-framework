# @acanowl/utils

## 2.0.0

### Major Changes

- 全面重构 `@acanowl/utils` 并修复工具函数边界问题：

  - `createConfig` / `createConfigList` 移除 `keyList` 参数，签名调整为 `(item, commonOptions?)` / `(arr, commonOptions?)`；输出字段固定为 `label` / `prop`，合并优先级为 `commonOptions < label/prop < 单列自定义配置`。
  - `ConfigItem`、`ConfigList`、`ConfigObject`、`ConfigLabel` 类型迁移到本包 `arr` 模块。
  - `errorCatch` 返回类型调整为 `unknown`。
  - 修复 `deepMerge` 假值覆盖/共享引用/原型污染/循环引用、`deepClone` 循环引用与稀疏数组、`roundNumber` 科学计数法与极大指数、`dateFormat` / `formatDate` 非法日期、`getQueryParams` 无 window 环境与 hash 解析、`flattenArray` 深层嵌套栈溢出、`hasKey(null)` 等边界问题。
  - 单元测试改为直接测试源码并按导出函数拆分 `describe`（共 170 条用例）；文档示例改为由 TypeDoc 插件从 `*.spec.ts` 自动注入。
  - 移除已废弃的 `getUrlParams` / `getUrlParamsByKey`，请使用 `getQueryParams` / `getQueryParamsByKey`。
  - 完善 `exports`（ESM/CJS + d.ts）与 `sideEffects: false`，构建改为非压缩并输出 sourcemap；移除未使用的 `@babel/parser`、`vue` 依赖。

### Patch Changes

- Updated dependencies
  - @acanowl/types@2.0.0

## 1.3.3

### Patch Changes

- 新增 ts 类型与通用函数
- Updated dependencies
  - @acanowl/types@1.2.1

## 1.3.2

### Patch Changes

- 3955390: 移除 roundNumber 方法 BigInt 处理
- 修复引用异常

## 1.3.1

### Patch Changes

- 修复 roundNumber 转换错误问题

## 1.3.0

### Minor Changes

- 4bd199e: utils/str 新增四舍五入函数及相关测试用例
- facbdc1: utils 新增 arr 工具函数

### Patch Changes

- 2b4a622: 修复 roundNumber 四舍五入异常问题
- 优化 roundNumber 极大整数处理

## 1.2.0

### Minor Changes

- 7eb5b58: 调整发布 npm 方式
- 62be52f: 生成 vitepress 相关 md
- 7c13b17: utils/types 发布指令调整
- 1a4198c: 新增 valid、str 相关工具函数

### Patch Changes

- Updated dependencies [7eb5b58]
- Updated dependencies [7c13b17]
  - @acanowl/types@1.2.0

## 1.1.0

### Minor Changes

- utils/types 构建方式调整为 tsup

### Patch Changes

- Updated dependencies
  - @acanowl/types@1.1.0
