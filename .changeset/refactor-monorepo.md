---
'@acanowl/types': major
'@acanowl/utils': major
'@acanowl/cli': minor
---

全面重构仓库：

- 工程统一：根 ESLint/Prettier/Vitest/tsconfig.base、publint 友好的包 `exports`/`files`，移除未使用依赖（turbo、stylelint、vite、vite-plugin-dts、utility-types、@babel/parser 等）。
- 文档链重构：删除 `generate.mjs`、`docs/test` 与全部 `@include ../../../../...`；新增 TypeDoc 插件从 `*.spec.ts` 自动注入示例并生成 POSIX 导航，生成产物不再提交。
- `@acanowl/types`：仅保留通用类型，`ConfigItem/ConfigList/ConfigObject/LOOP/PartialObject` 迁移到 `@acanowl/utils` 的 `arr` 模块（`ConfigLabel`、`ConfigItem`、`ConfigList`、`ConfigObject`）。
- `@acanowl/utils`：`createConfig` / `createConfigList` 移除 `keyList`，签名改为 `(item, commonOptions?)` / `(arr, commonOptions?)`，合并优先级为 `commonOptions < label/prop < 单列自定义配置`；`errorCatch` 返回类型改为 `unknown`。
- `@acanowl/cli`：修复 `-r/--registry` 失效、异步遍历未等待、命令输出截断、取消交互报错、shell 参数注入等问题；缓存改写到 `~/.acanowl/cache`。
