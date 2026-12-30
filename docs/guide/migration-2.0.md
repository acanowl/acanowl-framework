# 2.0 迁移指南

本指南适用于从 1.x 升级到 2.0 的用户。2.0 主要围绕「类型拆分、配置工具收敛、文档示例自动化」做了重构，包含若干破坏性变更。

## 安装

```sh
pnpm add @acanowl/utils@^2.0.0 @acanowl/types@^2.0.0
pnpm add -D @acanowl/cli@^1.1.0
```

## 破坏性变更

### 1. Config 相关类型迁移到 `@acanowl/utils`

`ConfigItem`、`ConfigList`、`ConfigObject`、`ConfigLabel` 从 `@acanowl/types` 迁移到 `@acanowl/utils`（`arr` 模块），`@acanowl/types` 只保留通用类型。

```ts
// 旧
import type { ConfigItem, ConfigList } from '@acanowl/types'

// 新
import type { ConfigItem, ConfigList } from '@acanowl/utils'
```

### 2. `createConfig` / `createConfigList` 移除 `keyList`

旧签名需要显式传入 `keyList`，新签名固定输出 `label` / `prop`，通用配置通过第二参传入：

```ts
// 旧
createConfig(['姓名', 'name'], ['label', 'prop'], { classify: 'text-title' })
createConfigList(list, ['label', 'prop'], { classify: 'text-title' })

// 新
createConfig(['姓名', 'name'], { classify: 'text-title' })
createConfigList(list, { classify: 'text-title' })
```

合并优先级为：

```text
commonOptions（默认值） < 元组生成的 label / prop < 单列自定义配置
```

### 3. `errorCatch` 返回类型调整为 `unknown`

`errorCatch` 不再强行断言为 `string`，需要展示时请按 `unknown` 处理：

```ts
const message = String(errorCatch(error))
```

### 4. 移除废弃别名 `getUrlParams` / `getUrlParamsByKey`

统一使用新 API（注意参数顺序为 `(key, url?)`）：

```ts
// 旧
getUrlParams(url)
getUrlParamsByKey(url, 'page')

// 新
getQueryParams(url)
getQueryParamsByKey('page', url)
```

### 5. `@acanowl/cli` 自定义指令缓存位置变更

缓存从包安装目录迁移到用户目录 `~/.acanowl/cache/instruction.json`，升级后旧缓存不会自动迁移，需要重新添加自定义指令。

## 文档示例机制变化

源码 JSDoc 不再使用 `@include ../../../../docs/test/...`。示例统一写在对应模块的 `*.spec.ts` 中，按 `describe('导出函数名', ...)` 组织，文档构建时由 TypeDoc 插件自动注入到同名函数页面末尾的「示例」章节。

新增示例只需：

```ts
describe('myFunction', () => {
  test('基础用法', () => {
    expect(myFunction(1)).toBe(2)
  })
})
```

## 升级检查清单

- [ ] 将 `Config*` 类型导入来源从 `@acanowl/types` 改为 `@acanowl/utils`
- [ ] 移除所有 `createConfig` / `createConfigList` 的 `keyList` 参数
- [ ] 把 `getUrlParams` / `getUrlParamsByKey` 替换为 `getQueryParams` / `getQueryParamsByKey`
- [ ] 检查 `errorCatch` 返回值的使用方式
- [ ] 重新添加 CLI 自定义指令（如使用）
- [ ] 删除项目内旧的 `docs/test/**` 示例文件与 `@include` 引用
