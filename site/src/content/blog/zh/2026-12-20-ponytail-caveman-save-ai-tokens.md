---
title: "ponytail 值得装，caveman 别装"
description: "ponytail 只改提示词，最差没省到。caveman 的 65% 省 token 来自聊天式回答，JetBrains 独立 A/B 在真实编码任务上只测到 8.5% 输出 token 降幅，提示词开销还会让短会话倒亏"
pubDatetime: 2026-12-20T00:00:00Z
modDatetime: 2026-12-22T00:00:00Z
draft: false
tags:
  - AI
  - Claude Code
  - OpenCode
  - Token
lang: zh
---

省 AI 编程 token 的工具里，ponytail 是确定的一个：一个提示词，装上就少写废话代码，最差情况也只是没省到。

caveman 不推荐。它宣传的 65% 省 token 来自聊天式文字回答；真实编码 agent 的输出大头是代码、diff 和工具调用，这些它原样保留，只剩工具调用之间的旁白能压。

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

## caveman：宣传和实测

仓库：[JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman)，Apache-2.0。

最早是让模型用"穴居人语"简短回答的 skill。5.x 扩成六块：短回答、压缩喂给模型的日志/diff/JSON/测试输出、按问题选模型和推理档位、复用脚本、查 token 去向、压缩网页。默认全开。

JetBrains 2026 年 7 月的[独立 A/B](https://blog.jetbrains.com/ai/2026/07/speak-to-ai-agents-like-cavemen-tosave-tokens/) 测了其中的短回答 skill：

- 环境：Claude Code 2.1.200、claude-sonnet-5、SkillsBench 86 题、3 轮约 240 次运行，约 $106。
- 强制开启 skill 后，82 个配对任务的输出 token 从 592k 降到 542k，少 8.5%。这是强制开启的上限，靠自动触发省得更少或没有。
- 任务质量没有可检测差异：平均分 0.326 对 0.311（p=0.82），8 题更好、10 题更差、64 题持平。
- 成本期望降约 10%，单次波动就能吃掉。

仓库自己的 [HONEST-NUMBERS](https://github.com/JuliusBrussee/caveman/blob/main/docs/HONEST-NUMBERS.md) 也写明了边界：

- 短回答 skill 不压输入，输入压缩是 0%。跟 `Answer concisely.` 对照，n=10、单次运行、只量输出长度：caveman 中位 3%，ultracave 35%，megacave 9%，测的还是 3.1.0 的规则文本。
- 对默认啰嗦回答能省多少，仓库没有公开实测。
- [issue #145](https://github.com/JuliusBrussee/caveman/issues/145) 里用户估算规则块每轮多花约 1–1.5k 输入 token，短问答是净亏；他改用 70 token 的 `CLAUDE.md` 规则，效果接近 caveman lite。
- [issue #506](https://github.com/JuliusBrussee/caveman/issues/506) 显示按请求计费的 Copilot premium requests 不会因为回答变短而减少。

5.x 新增的代理层有自己的数据：32 个任务上会话成本降 42.9%，另在 6 个确定性大工具输出负载上输入 token 少 33.2%。这是仓库自测，负载是固定的大段工具输出，不是开放式编码任务。OpenCode 里 `caveman enable opencode` 只接管 `openai`、`anthropic`、`opencode-go` 三类 provider；用别的 provider（比如本地网关 `magpie`）走不到代理，`caveman status` 会警告，只剩规则和工具输出改写。

想少看废话回答，直接在 `AGENTS.md` 或 `CLAUDE.md` 写一条简短规则，开销几十 token，不用装代理和插件。

---

## 怎么选

装 ponytail，不装 caveman。

ponytail 不改 provider，任何支持的 Agent 都能用。caveman 要改 Agent 配置、读本机登录信息，省 token 的大头还绑在自家代理层。

---

## 边界

- 模型质量、任务难度对账单的影响比这两个工具大。
- JetBrains 测的是短回答 skill，不是 caveman 5.x 的代理层；代理层省多少只有仓库自家在窄工作负载上的数据，没有独立验证。
- 两个同时装的叠加效果没有公开实测。
- ponytail 的收益数字来自仓库自测，不是独立评测。
