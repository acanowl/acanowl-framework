# @acanowl/cli

懒人开发小工具，命令名 `c`（键盘上好按）。基于 `cac` + `prompts` + `cli-table` + `picocolors`。

## 安装

```sh
pnpm add -g @acanowl/cli
```

本地调试也可以直接运行构建产物：

```sh
pnpm --filter @acanowl/cli build
node packages/cli/dist/index.js --help
```

## 命令

### `c ver [...nodeName]` 检查依赖版本

| 用法                                             | 说明                         |
| ------------------------------------------------ | ---------------------------- |
| `c ver`                                          | 交互输入包名（空格分隔多个） |
| `c ver lodash vue`                               | 查询多个包的最新版本         |
| `c ver lodash -l` / `--list`                     | 查询所有版本                 |
| `c ver lodash -r https://registry.npmmirror.com` | 指定 npm 源                  |
| `c ver lodash -r`                                | 交互输入 npm 源              |

### `c command [instruction]` 管理自定义指令

| 用法                                              | 说明         |
| ------------------------------------------------- | ------------ |
| `c command`                                       | 交互新增指令 |
| `c command deploy -c "pnpm build && pnpm deploy"` | 新增指令     |
| `c command deploy -c "..."` 后再 `c deploy`       | 执行指令     |
| `c command -d` / `c command deploy -d`            | 删除指令     |
| `c command --delete-all`                          | 删除全部指令 |
| `c command -l` / `--list`                         | 查看全部指令 |

自定义指令的缓存保存在用户目录 `~/.acanowl/cache/instruction.json`，不会写入全局包安装目录。

## 目录结构

```
src/
  index.ts          入口（bin）
  cli/              命令注册
  commands/         version / instruction / exec 三个命令实现
  services/         cache / exec / prompt / table 基础能力
  config/           常量配置
```

## 开发命令

```sh
pnpm --filter @acanowl/cli dev
pnpm --filter @acanowl/cli build
pnpm --filter @acanowl/cli typecheck
```
