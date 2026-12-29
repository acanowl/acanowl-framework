# @acanowl/types

acanowl-framework 的通用 TypeScript 类型集合，仅提供类型定义，无运行时代码。

## 安装

```sh
pnpm add -D @acanowl/types
```

## 类型清单

### 基础类型（`src/base`）

| 类型              | 说明                                                                     |
| ----------------- | ------------------------------------------------------------------------ |
| `StrOrNum`        | `string \| number`                                                       |
| `StrOrNumOrBool`  | `string \| number \| boolean`                                            |
| `BaseType`        | 基础类型集合（含 `null` / `undefined` / `symbol` / `bigint` / `object`） |
| `DeepPartial<T>`  | 深度可选                                                                 |
| `DeepReadonly<T>` | 深度只读                                                                 |

### 工具类型（`src/utility`）

| 类型                                   | 说明               |
| -------------------------------------- | ------------------ |
| `GenFn<In, Out = In>`                  | 单参数通用函数类型 |
| `PlainObject<T = unknown, K = string>` | 键值对象类型       |
| `PlainObjectList<T>`                   | 对象数组类型       |

> 与业务强相关的配置类型（`ConfigItem`、`ConfigList`、`ConfigObject`、`ConfigLabel`）已内聚到 `@acanowl/utils` 的 `arr` 模块中，不再污染通用类型包。

## 开发命令

```sh
pnpm --filter @acanowl/types build
pnpm --filter @acanowl/types typecheck
```
