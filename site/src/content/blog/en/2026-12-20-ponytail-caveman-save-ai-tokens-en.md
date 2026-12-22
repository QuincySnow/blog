---
title: "ponytail is worth installing, skip caveman"
description: "ponytail only changes the prompt; worst case you save nothing. caveman's 65% claim comes from chat-style replies. JetBrains' independent A/B measured 8.5% fewer output tokens on real coding tasks, and prompt overhead can make short sessions a net loss"
pubDatetime: 2026-12-20T00:00:00Z
modDatetime: 2026-12-22T00:00:00Z
draft: false
tags:
  - AI
  - Claude Code
  - OpenCode
  - Token
lang: en
---

Among tools that cut AI coding tokens, ponytail is the sure bet: one prompt, less unnecessary code, and the worst case is no savings.

caveman is not recommended. Its advertised 65% token saving comes from chat-style prose. In real coding agents, code, diffs, and tool calls dominate output, and caveman leaves them verbatim; only narration between tool calls gets compressed.

---

## ponytail: write less code

Repo: [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail), MIT.

It is one prompt (`skills/ponytail/SKILL.md`) that turns the agent into "the laziest senior dev in the room": read the code and trace the real flow first, then take the smallest rung on the ladder. No unrequested abstractions, config, or compatibility layers.

What it never cuts is explicit: trust-boundary validation, error handling, security, accessibility, and one test for any logic with a branch, loop, parser, money, or security.

Claude Code:

```text
/plugin marketplace add DietrichGebert/ponytail
/plugin install ponytail@ponytail
```

Codex:

```bash
codex plugin marketplace add DietrichGebert/ponytail
codex plugin add ponytail@ponytail
```

Pi:

```bash
pi install git:github.com/DietrichGebert/ponytail
```

OpenCode (2.x):

```bash
opencode plugin add @dietrichgebert/ponytail
```

OpenCode 1 has no `plugin add`; add `"plugin": ["@dietrichgebert/ponytail"]` to `opencode.json`. Other agents (Cursor, Copilot, etc.): copy `AGENTS.md` into the project root, or have the agent install `SKILL.md` as a skill. It runs every session; `/ponytail lite|full|ultra|off` changes intensity.

Self-reported benchmark, 39 tasks, Opus 5.5, 5 runs each: 53% less code, 45% fewer tokens, 26% lower cost; 98% of risky logic ships with a test vs 68% without.

---

## caveman: the pitch vs. the measurements

Repo: [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman), Apache-2.0.

It started as a skill that makes the model answer in terse "caveman" speech. 5.x expands to six parts: short answers, compressed tool output before the model reads it, model/effort selection, reusable scripts, token-waste reports, and compressed web pages. All enabled by default.

JetBrains ran an [independent A/B](https://blog.jetbrains.com/ai/2026/07/speak-to-ai-agents-like-cavemen-tosave-tokens/) of the short-answer skill in July 2026:

- Setup: Claude Code 2.1.200, claude-sonnet-5, 86 SkillsBench tasks, 3 runs, about 240 billed trials, about $106.
- With the skill forced on, output tokens on 82 paired tasks fell from 592k to 542k, 8.5% less. That is the ceiling with activation forced; auto-triggered use saves less or nothing.
- No detectable quality difference: average score 0.326 vs 0.311 (p=0.82), 8 tasks better, 10 worse, 64 tied.
- Expected cost reduction is about 10%, routinely erased by single-trial variance.

The repo's own [HONEST-NUMBERS](https://github.com/JuliusBrussee/caveman/blob/main/docs/HONEST-NUMBERS.md) also states the limits:

- The response skill does not compress input; input reduction is 0%. Against a plain `Answer concisely.` control, n=10, one run, output length only: caveman 3%, ultracave 35%, megacave 9% at the median, measured on the 3.1.0 skill text.
- Savings against default verbose replies are not published.
- In [issue #145](https://github.com/JuliusBrussee/caveman/issues/145) a user estimates the rules block adds about 1–1.5k input tokens per turn, a net loss for short Q&A; a 70-token `CLAUDE.md` rule gave similar results to caveman lite.
- [Issue #506](https://github.com/JuliusBrussee/caveman/issues/506) shows Copilot premium requests, billed per request, do not decrease when the answer gets shorter.

The 5.x proxy layer has its own numbers: 42.9% cheaper sessions over 32 tasks, and 33.2% fewer input tokens on six deterministic large tool-output workloads. Both are repo self-benchmarks on fixed large tool outputs, not open-ended coding tasks. In OpenCode, `caveman enable opencode` only routes the `openai`, `anthropic`, and `opencode-go` providers. Any other provider, such as a local gateway `magpie`, bypasses the proxy; `caveman status` prints a warning, leaving only rules and tool-output rewriting.

For shorter replies, put one brief rule in `AGENTS.md` or `CLAUDE.md` for a few dozen tokens of overhead; no proxy or plugin needed.

---

## Which to pick

Install ponytail, skip caveman.

ponytail leaves your provider alone and works on any supported agent. caveman modifies agent config, reads local logins, and ties its main savings to its own proxy layer.

---

## Limits

- Model choice and task difficulty affect the bill more than either tool.
- JetBrains tested the short-answer skill, not caveman 5.x's proxy layer. Proxy savings only have the repo's own numbers on narrow workloads, with no independent verification.
- No public benchmark for running both together.
- ponytail's savings numbers are self-reported, not an independent evaluation.
