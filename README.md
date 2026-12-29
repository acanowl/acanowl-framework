# acanowl-framework

CAN, one framework for development。pnpm monorepo，包含通用类型、工具函数库、命令行工具与 VitePress 文档站。

## 目录结构

```
acanowl-framework/
├── packages/
│   ├── types/          @acanowl/types   通用 TypeScript 类型（仅类型，无运行时代码）
│   ├── utils/          @acanowl/utils   通用工具函数（valid/date/str/object/arr/error）
│   └── cli/            @acanowl/cli     命令行工具 c（版本查询 / 自定义指令）
├── docs/               @acanowl/docs    TypeDoc + VitePress 文档站（private）
│   ├── .vitepress/     VitePress 配置，navigation.json 由 TypeDoc 插件生成
│   ├── typedoc-plugin.mjs   自动从 *.spec.ts 注入示例 + 生成侧边导航
│   └── typedoc.config.cjs
├── .changeset/         changesets 发布配置（access: public）
├── .husky/             pre-commit（lint-staged）+ commit-msg（commitlint）
├── eslint.config.mjs   全仓库统一 ESLint 配置
├── vitest.config.ts    全仓库 Vitest 配置
├── tsconfig.base.json  各包共享的 TypeScript 基础配置
└── .github/workflows/  CI（lint / typecheck / test / build / docs build）
```

## 环境要求

- Node.js >= 18
- pnpm 9（`packageManager: pnpm@9.15.0`）

## 快速开始

```sh
pnpm install
pnpm typecheck
pnpm test
pnpm build
pnpm docs:build
```

## 根脚本

| 脚本                                              | 说明                                                                                           |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `pnpm build`                                      | 递归构建 `packages/*`（types 仅出 d.ts；utils 出 ESM+CJS+d.ts+sourcemap；cli 出 node ESM bin） |
| `pnpm dev`                                        | 并行启动各包开发模式                                                                           |
| `pnpm typecheck`                                  | 先构建各包产物，再递归执行 `tsc --noEmit`（全新拉取可直接运行）                                |
| `pnpm test` / `test:watch`                        | Vitest（仅运行 `packages/**/src/**/*.spec.ts`）                                                |
| `pnpm lint` / `lint:fix`                          | ESLint 全仓库检查 / 修复                                                                       |
| `pnpm format` / `format:check`                    | Prettier 格式化 / 校验                                                                         |
| `pnpm docs:dev`                                   | 生成 API 文档并启动 TypeDoc watch + VitePress dev                                              |
| `pnpm docs:build` / `docs:preview`                | 构建文档静态站点（输出 `docs/.vitepress/dist`）/ 本地预览                                      |
| `pnpm changeset` / `version-packages` / `release` | changeset 记录变更 / 升级版本 / 构建并发布                                                     |

## 文档示例机制（不再手写 `@include ../../../../...`）

- 源码 JSDoc 不再引用 `docs/test/**` 的外部 markdown，也不需要维护 `docs/test` 目录。
- `docs/typedoc-plugin.mjs` 在 TypeDoc 生成阶段解析各包 `*.spec.ts`：
  - 按 `describe('导出函数名', ...)` 归组，提取 `test(...)` 代码与最后一个 `expect(...).toBe/toXxx(...)` 作为示例注入同名函数文档页末尾的「示例」章节；
  - 同时生成 POSIX 路径的 `.vitepress/navigation.json` 侧边导航（Windows 下也不会出现反斜杠链接）。
- 新增示例只需在对应模块的 `*.spec.ts` 中写 `describe('函数名', ...)`。
- `docs/api`、`docs/.vitepress/navigation.json`、`docs/.vitepress/dist`、`docs/.vitepress/cache` 均为生成产物，已加入 `.gitignore`，不再提交。

## 包说明

- [packages/types/README.md](packages/types/README.md)：`StrOrNum`、`DeepPartial`、`DeepReadonly`、`PlainObject`、`GenFn` 等通用类型。
- [packages/utils/README.md](packages/utils/README.md)：工具函数与 `createConfig` / `createConfigList` 配置合并优先级（`commonOptions < label/prop < 单列自定义配置`）。
- [packages/cli/README.md](packages/cli/README.md)：`c` 命令用法；缓存写入 `~/.acanowl/cache`。

## 工程规范

- 提交信息遵循 Conventional Commits（commitlint 校验，`fix(scope)!:` 表示破坏性变更）。
- 提交前 lint-staged 自动执行 ESLint + Prettier（`.husky/pre-commit`）。
- TypeScript 使用 `strict: true`，统一继承根 `tsconfig.base.json`。
- 发布前用 `pnpm changeset` 记录变更，`pnpm release` 会先构建再 `changeset publish`。

## 文档站自动部署（GitHub Actions）

`.github/workflows/docs-deploy.yml` 会在 `master` 分支收到涉及 `packages/**`、`docs/**`、根配置的推送（或手动触发 `workflow_dispatch`）时：

1. 安装依赖并执行 `pnpm docs:build`；
2. 通过 `DOCS_DEPLOY_TOKEN` 将 `docs/.vitepress/dist` 发布到 `acanowl/acanowl.github.io` 的 `master` 分支（用户站点 https://acanowl.github.io/）。

### 配置 `DOCS_DEPLOY_TOKEN`

1. 生成 PAT（推荐 Fine-grained token）：GitHub 右上角头像 → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**
   - Resource owner：`acanowl`
   - Repository access：**Only select repositories** → 选择 `acanowl/acanowl.github.io`
   - Repository permissions：**Contents → Read and write**（Metadata 会自动只读）
   - 设置过期时间后生成并复制 token（`github_pat_...`）
   - 也可用 Classic token：**Personal access tokens → Tokens (classic)**，勾选 `repo` 权限
2. 添加到本仓库：`acanowl/acanowl-framework` → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**
   - Name：`DOCS_DEPLOY_TOKEN`
   - Secret：粘贴上一步的 token
3. 触发部署：推送到 `master`（改动 `packages/**` 或 `docs/**` 等），或在 **Actions → Deploy Docs → Run workflow** 手动运行。

> 未配置该 secret 时工作流会在 `Check deploy token` 步骤明确报错退出；`pnpm docs:build` 本身只做本地构建，不会推送任何内容。
