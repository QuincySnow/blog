---
title: OpenCode 本地工具链实战：Superpowers、CodeGraph、知识图谱与上下文管理
description: 一套面向长会话与复杂代码库的 OpenCode 本地工作流：流程、代码理解、上下文管理和通知
pubDatetime: 2026-04-16T00:00:00Z
lang: zh
tags: ["OpenCode", "AI 编程", "效率工具"]
---

# OpenCode 本地工具链实战：Superpowers、CodeGraph、知识图谱与上下文管理

一段长会话里，真正容易失控的通常不是模型能力，而是流程、代码定位和上下文。下面这套本地工具链把这些问题拆开处理：Superpowers 管流程，CodeGraph 和知识图谱负责理解代码，context-mode 管理工具输出，DCP 清理不再需要的上下文；桌面通知则只是可选的收尾体验。

## 这套组合解决什么问题？

复杂代码库不适合每次都从文件树开始搜索；长会话也不该把每一次命令输出都永久留在上下文中。把职责分开后，OpenCode 可以在需要时定位符号和调用路径，把大输出留在本地索引中，再把流程约束和上下文维护交给专门工具。

本文涉及的项目：

- [CodeGraph](https://github.com/colbymchenry/codegraph)
- [codebase-memory-mcp](https://github.com/DeusData/codebase-memory-mcp)
- [context-mode](https://github.com/mksglu/context-mode)
- [Dynamic Context Pruning](https://github.com/Opencode-DCP/opencode-dynamic-context-pruning)
- [opencode-mem](https://github.com/tickernelz/opencode-mem)：基于本地向量数据库的跨会话持久记忆
- [agent-skills](https://github.com/addyosmani/agent-skills)：面向 AI 编码代理的工程技能集
- [ponytail](https://github.com/DietrichGebert/ponytail)：让代理按“最懒资深工程师”的方式做最小改动

## 七层职责分工

1. **Superpowers：流程层。** 用于把需求澄清、排查、测试和完成前验证变成明确步骤，避免直接跳到实现；[agent-skills](https://github.com/addyosmani/agent-skills) 和 [ponytail](https://github.com/DietrichGebert/ponytail) 属于同一层，可按任务叠加使用。
2. **CodeGraph：符号与调用路径层。** 为仓库建立本地代码图后，可以直接围绕符号、文件或问题探索关联代码。
3. **codebase-memory-mcp：知识图谱层。** 通过 MCP 工具 `index_repository` 建立索引，再用 `search_graph` 找到函数、类、路由等结构化对象，并用 `trace_path` 追踪调用或数据路径。
4. **context-mode：上下文处理层。** `ctx_execute`（配合 `file` 参数）让分析在沙箱中完成；`ctx_batch` 适合批量收集命令结果；`ctx_index` 用于预先索引文档或大文件，`ctx_search` 用于从已索引内容中检索需要的片段。
5. **DCP：上下文修剪层。** 它负责在会话中清理不再需要的工具输出，让当前任务保留更相关的上下文。
6. **opencode-mem：记忆层。** 用本地向量数据库保存跨会话的项目记忆：会话空闲时自动提炼技术上下文，后续会话自动注入相关记忆，也可以直接调用 `memory` 工具存取。
7. **内置通知：可选通知层。** OpenCode 自带系统通知和提示音，仅在需要离开终端等待任务完成时在 `cli.json` 中开启。

## 安装与初始化

先按各项目官方文档完成对应安装。CodeGraph 的官方 CLI 流程如下：

```bash
codegraph install
codegraph init
```

初始化后，可以从一个具体问题开始探索代码：

```bash
codegraph explore "authentication flow"
```

codebase-memory-mcp 和 context-mode 通过 OpenCode 的 MCP 工具面使用即可。前者的重点是先用 `index_repository` 索引仓库，再按需调用 `search_graph` 和 `trace_path`；后者则把耗时命令或大文件的分析结果留在可检索的本地上下文中。这里不提供未经官方来源验证的安装命令。

Dynamic Context Pruning 可按其官方命令全局安装：

```bash
opencode plugin add @tarquinen/opencode-dcp@latest
```

opencode-mem 直接加入配置的 `plugins` 列表即可，首次启动会在 `~/.config/opencode/opencode-mem.jsonc` 生成注释完整的模板：

```json
{ "plugins": ["opencode-mem@latest"] }
```

它的记忆保存在本地（默认 `~/.opencode-mem/data`），可在 `http://127.0.0.1:4747` 的 Web UI 中浏览和编辑。

## 每天如何使用

从任务而不是工具开始：先让 Superpowers 帮你确定是排查、实现还是审查；需要理解现有逻辑时，优先用 CodeGraph 或知识图谱定位符号和路径，而不是反复全文搜索。

遇到大文件、构建日志或多条独立命令时，把分析交给 context-mode。`ctx_execute` 适合执行并提炼命令输出（用 `file` 参数可分析文件而不把整份内容带入会话），`ctx_batch` 用于成组收集，`ctx_index` 建立可检索索引，而 `ctx_search` 只取回后续真正需要的内容。

完成修改后，回到项目本身运行最小而完整的验证命令。DCP 在后台处理会话中已经过时的工具上下文，不需要改变上述工作顺序。

## 可选：桌面通知

系统通知已经内置，不需要额外安装插件。把下面的配置写入 `~/.config/opencode/cli.json`，终端失去焦点时会收到系统通知和提示音：

```json
{
  "$schema": "https://opencode.ai/v2/cli.json",
  "attention": {
    "notifications": true,
    "sound": true,
    "volume": 0.4,
    "sound_pack": "opencode.default"
  }
}
```

需要为某个事件换提示音时，用 `attention.sounds` 覆盖 `default`、`question`、`permission`、`error`、`done` 或 `subagent_done`。这段配置完全可选，不使用桌面通知时无需添加。

## 实战记录：让 opencode-mem 真正生效

装好插件后最容易卡住的一步不是配置本身，而是进程。桌面 App 重启了，插件却仍跑在旧的后台服务进程里，配置不会重载。正确做法是先 `opencode reload`；需要彻底重启后台服务时用 `opencode service restart`。

配置里两处值得注意：

- `opencodeModel: "inherit"` 可能报 `no session model was recorded for this prompt`，改成显式模型即可，例如 `opencode-go/deepseek-v4.1-flash`。
- 日志出现 `opencode providers connected: {"configured":"magpie"}` 说明 provider 已就绪，不再报 `provider not ready`。

当前配置（`~/.config/opencode/opencode-mem.jsonc`）：

```json
{
  "opencodeProvider": "magpie",
  "opencodeModel": "opencode-go/deepseek-v4.1-flash"
}
```

验证是否真的写库：起一个测试会话，等它空闲后看日志。出现 `Auto-capture memory persisted: {... "action":"add"}` 就说明自动提炼成功。

几种正常现象：

- 太短的对话会被判为 `Auto-capture skipped`，表示没有值得记录的内容，不是故障。
- 用户画像约每 10 条 prompt 更新一次，日志形如 `user-profile-learning: check {"count":5,"threshold":10}`。

自动提炼会额外调用一次模型（本地端点成本低，但仍占资源）。先跑几天，看 `~/.opencode-mem/` 的 Stats 页再决定是否调整 `autoCaptureEnabled` 的频率。

## 结论

这不是一个靠单一插件解决所有问题的配置。流程、代码理解、上下文和记忆分别交给合适的工具：Superpowers 提供工作步骤，CodeGraph 与 codebase-memory-mcp 提供仓库级定位能力，context-mode 处理和检索大输出，DCP 维护会话上下文，opencode-mem 把项目记忆延续到下一次会话；系统通知则按需开启即可。
