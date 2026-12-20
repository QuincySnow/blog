---
title: "ponytail 值得装，caveman 看 provider"
description: "ponytail 只改提示词，稳定推荐；caveman 收益依赖代理层，provider 不走它的路由就只剩规则和工具输出改写"
pubDatetime: 2026-12-20T00:00:00Z
modDatetime: 2026-12-20T00:00:00Z
draft: false
tags:
  - AI
  - Claude Code
  - OpenCode
  - Token
lang: zh
---

省 AI 编程 token 的工具里，ponytail 是最确定的一个：一个提示词，装上就少写废话代码，最差情况也只是没省到。

caveman 方向对，但收益分两半：规则和 hooks 装完就生效，省钱的大头在 provider 代理层。代理接不上，能省多少不好说。

两个工具的收益数字都来自各自仓库的自测，不是独立评测。

---

## ponytail：少写代码

仓库：[DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail)，MIT。

实际就一个提示词（`skills/ponytail/SKILL.md`），把 Agent 变成"最懒的资深开发"：先读代码、追踪真实调用链，再按梯子选最小改动，不写没人要的抽象、配置、兼容层。

它不砍的东西写得很明确：信任边界校验、错误处理、安全、可访问性，以及带分支/循环/解析/钱/安全的逻辑必须留一个测试。

Claude Code 安装：

```text
/plugin marketplace add DietrichGebert/ponytail
/plugin install ponytail@ponytail
```

Codex：

```bash
codex plugin marketplace add DietrichGebert/ponytail
codex plugin add ponytail@ponytail
```

Pi：

```bash
pi install git:github.com/DietrichGebert/ponytail
```

OpenCode（2.x）：

```bash
opencode plugin add @dietrichgebert/ponytail
```

OpenCode 1 没有 `plugin add`，在 `opencode.json` 加 `"plugin": ["@dietrichgebert/ponytail"]`。其它 Agent（Cursor、Copilot 等）把仓库里的 `AGENTS.md` 拷进项目根目录，或让它把 `SKILL.md` 装成 skill。装完每个会话自动生效，`/ponytail lite|full|ultra|off` 调档。

仓库自测 39 个任务、Opus 5.5 各跑 5 次：代码少 53%，token 少 45%，成本少 26%；高风险逻辑带测试的比例 98%，不装时 68%。

---

## caveman：少说少读

仓库：[JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman)，Apache-2.0。

最早是让模型用"穴居人语"简短回答的 skill，5.x 扩成六个部分：短回答、压缩喂给模型的日志/diff/JSON/测试输出、按问题自动选模型和推理档位、复用脚本、查 token 去向、压缩网页。

默认全开，每项能单独关，比如 `caveman off browse`。

通用安装（Node.js 22.13+）：

```bash
npx @caveman-ai/cli@latest
```

它会扫描本机 Agent 和登录态，列出来让你确认后再改。

只装 OpenCode：

```bash
npx -y github:JuliusBrussee/caveman -- --only opencode
```

会写入 `~/.config/opencode/plugins/caveman/`、`opencode.json` 和 `AGENTS.md`。npm 12 及以上要加 `--allow-git=root`。

只装 Pi：

```bash
caveman enable pi
```

生成 `~/.pi/agent/extensions/caveman-native.js`。

只想要 Claude Code 插件：

```text
/plugin marketplace add JuliusBrussee/caveman
/plugin install caveman@caveman
```

常用检查命令：

```bash
caveman status        # 当前开了哪些
caveman learn         # token 花在哪了
caveman stats         # 省了多少
caveman doctor        # 哪里配坏了
```

### 关键限制：provider 不在名单里就没代理

OpenCode 里执行 `caveman enable opencode` 只会接管 `openai`、`anthropic`、`opencode-go` 三类 provider。当前用的是别的（比如本地网关 `magpie`）时，请求直接发上游，不经过代理压缩，也不计数；`caveman status` 会给出 warning。

插件里的规则注入和工具输出改写还在跑，但 README 里"少读"那项 42.9% 的会话成本下降依赖代理层，provider 不在名单里就拿到。

状态和卸载用 `caveman doctor opencode` 能看出哪些 hook 真在运行。

---

## 怎么选

先装 ponytail。不用改 provider，任何支持的 Agent 都能用，最差只是没效果。

caveman 先跑 `caveman doctor opencode`（或对应 Agent），确认当前 provider 在接管列表里再装；不在的话只把它当规则加工具输出压缩插件，别按 README 的降幅预期账单。

两个都要改 Agent 配置、读本机登录信息，只从上面的官方仓库和 npm 包安装。

---

## 边界

- 模型质量、任务难度对账单的影响比这两个工具大。
- 两个同时装的叠加效果没有公开实测。
- caveman README 里 Auto、token 去向修复、prompt cache 保温等多项标着未测量；magpie 这类自定义 provider 走代理没有验证过。
