# @acanowl/cli

## 1.1.0

### Minor Changes

- 重构 `@acanowl/cli` 并修复已知问题：

  - 目录重构为 `cli` / `commands` / `services` / `config` 分层。
  - 修复 `-r/--registry` 失效、异步遍历未等待、命令输出截断、取消交互报错、命令参数注入等问题；Windows 下改为通过 `node + npm-cli.js` 执行 npm，避免 `execFile('npm.cmd')` 报 `spawn EINVAL`。
  - 自定义指令缓存迁移到 `~/.acanowl/cache`，不再写入全局包安装目录。
  - 新增 `parseVersions`、`formatTable`、`runCommand` / `runShell` 单元测试，完善 README。

### Patch Changes

- Updated dependencies
- Updated dependencies
  - @acanowl/types@2.0.0
  - @acanowl/utils@2.0.0

## 1.0.7

### Patch Changes

- Updated dependencies
  - @acanowl/types@1.2.1
  - @acanowl/utils@1.3.3

## 1.0.6

### Patch Changes

- Updated dependencies
  - @acanowl/types@2.0.0
  - @acanowl/utils@2.0.0

## 1.0.5

### Patch Changes

- Updated dependencies [3955390]
- Updated dependencies
  - @acanowl/utils@1.3.2

## 1.0.4

### Patch Changes

- Updated dependencies
  - @acanowl/utils@1.3.1

## 1.0.3

### Patch Changes

- Updated dependencies [2b4a622]
- Updated dependencies [4bd199e]
- Updated dependencies
- Updated dependencies [facbdc1]
  - @acanowl/utils@1.3.0

## 1.0.2

### Patch Changes

- Updated dependencies [7eb5b58]
- Updated dependencies [62be52f]
- Updated dependencies [7c13b17]
- Updated dependencies [1a4198c]
  - @acanowl/types@1.2.0
  - @acanowl/utils@1.2.0

## 1.0.1

### Patch Changes

- utils/types 构建方式调整为 tsup
- Updated dependencies
  - @acanowl/types@1.1.0
  - @acanowl/utils@1.1.0
