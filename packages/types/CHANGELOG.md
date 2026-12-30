# @acanowl/types

## 2.0.0

### Major Changes

- 全面重构 `@acanowl/types`：

  - 仅保留通用类型（`StrOrNum`、`StrOrNumOrBool`、`BaseType`、`DeepPartial`、`DeepReadonly`、`GenFn`、`PlainObject`、`PlainObjectList`），不再包含业务强相关的配置类型（已迁移至 `@acanowl/utils` 的 `arr` 模块）。
  - 完善 `DeepPartial` / `DeepReadonly`：基础类型、函数、Date / RegExp / Error / Promise 保持原样，数组与元组递归处理元素，Map / Set 递归处理键值；新增类型级测试。
  - 移除未使用的 `utility-types` 依赖；构建改为 `dts only`，新增 `exports`（仅 types）、补充 README。

## 1.2.1

### Patch Changes

- 新增 ts 类型与通用函数

## 1.2.0

### Minor Changes

- 7eb5b58: 调整发布 npm 方式
- 7c13b17: utils/types 发布指令调整

## 1.1.0

### Minor Changes

- utils/types 构建方式调整为 tsup
