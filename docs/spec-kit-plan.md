# 在本项目引入 Spec Kit 的方案

目标：在当前 Vite + React 项目中引入 Spec Kit（spec-driven development 工作流），生成规范、计划与任务文档，并通过 `/speckit.*` 指令驱动后续开发。

## 1. 前置条件

- 已安装：Git、Python 3.11+、uv
- AI agent：Codex CLI（本项目正在使用）

若缺少 uv（Spec Kit 推荐）：

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

> 若公司环境需要代理或企业 GitHub Token，后续 `specify init` 可用 `--github-token`。

## 2. 安装 Specify CLI

推荐持久化安装：

```bash
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git
```

验证：

```bash
specify check
```

## 3. 在现有项目中初始化 Spec Kit

本项目目录非空，初始化建议使用 `--here` + `--force`，并显式指定 AI 为 codex：

```bash
specify init --here --force --ai codex
```

如本机未安装其他 agent 工具，可跳过检测：

```bash
specify init --here --force --ai codex --ignore-agent-tools
```

预期新增（或合并）目录结构：

```
.specify/
  memory/constitution.md
  scripts/
  specs/
  templates/
```

> 注意：Spec Kit 可能会生成 `CLAUDE.md` 等模板类文件；请评估是否保留、重命名或与现有说明合并。

## 4. 建立项目宪法（治理原则）

在 Codex CLI 中执行：

```
/speckit.constitution 为本项目建立规范，聚焦代码质量、可维护性、Vite/React 最佳实践、测试策略与性能约束
```

该步骤会更新 `.specify/memory/constitution.md`。

## 5. 生成需求规格（Spec）

在 Codex CLI 中执行：

```
/speckit.specify 为本项目描述要实现的核心功能、用户流程与业务目标（只描述“做什么/为什么”，不描述技术细节）
```

产出位置示例：`.specify/specs/001-<feature>/spec.md`

## 6. 生成技术实现计划（Plan）

在 Codex CLI 中执行，明确当前项目技术栈：

```
/speckit.plan 本项目使用 Vite + React + TypeScript + @google/genai。保持现有目录结构，优先小步重构与组件复用，遵循已有 UI 风格。
```

产出位置示例：`.specify/specs/001-<feature>/plan.md` 与相关实现细节文档。

## 7. 生成任务拆解（Tasks）

```
/speckit.tasks
```

产出位置示例：`.specify/specs/001-<feature>/tasks.md`

## 8. 执行实现

```
/speckit.implement
```

## 9. 质量校验与回归

- 运行现有脚本：`npm run build` 或 `npm run dev` 验证
- 检查新增文件（特别是 `.specify/`）是否符合团队规范
- 确认未覆盖现有 README 与关键说明

## 10. 本项目建议的落地规范（可写入 constitution）

- 继续使用 Vite + React + TypeScript，不引入重型框架
- 组件优先复用 `components/`，避免重复 UI
- 前端代码放在 `front/`，服务端在 `backend/`，共享类型放在 `shared/`
- 用户登录使用 Google OAuth2，后端维护会话与用户数据隔离
- 使用 `scripts/` 提供一键启动与日志归档，统一输出到 `logs/`
- 新特性先通过 `/speckit.specify` 明确需求，再通过 `/speckit.plan` 明确技术
- 只在必要时新增依赖，新增依赖需说明理由

---

完成以上步骤后，本项目即具备 Spec Kit 的完整工作流能力。后续开发统一通过 `/speckit.*` 进行规范化执行。
