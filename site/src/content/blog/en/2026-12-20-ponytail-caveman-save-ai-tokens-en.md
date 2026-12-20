---
title: "ponytail is worth installing, caveman depends on your provider"
description: "ponytail only changes the prompt and is a safe recommendation. caveman's real savings depend on its proxy layer; if your provider is not routed, you only get rules and tool-output rewriting"
pubDatetime: 2026-12-20T00:00:00Z
modDatetime: 2026-12-20T00:00:00Z
draft: false
tags:
  - AI
  - Claude Code
  - OpenCode
  - Token
lang: en
---

Among tools that cut AI coding tokens, ponytail is the surest bet: one prompt, less unnecessary code, and the worst case is no savings.

caveman points in the right direction, but its savings come in two halves: rules and hooks work once installed, while the big savings live in the provider proxy layer. If the proxy does not see your requests, how much it saves is unclear.

Both sets of numbers come from the projects' own benchmarks, not independent reviews.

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

## caveman: say less, read less

Repo: [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman), Apache-2.0.

It started as a skill that makes the model answer in terse "caveman" speech. 5.x ships six parts: short answers, compressed logs/diffs/JSON/test output before the model reads them, model/effort selection, reusable scripts, token waste reports, and compressed web pages.

All on by default, each switchable, e.g. `caveman off browse`.

General install (Node.js 22.13+):

```bash
npx @caveman-ai/cli@latest
```

It scans local agents and logins, shows what it will change, and waits for confirmation.

OpenCode only:

```bash
npx -y github:JuliusBrussee/caveman -- --only opencode
```

Writes `~/.config/opencode/plugins/caveman/`, `opencode.json`, and `AGENTS.md`. Add `--allow-git=root` on npm 12+.

Pi only:

```bash
caveman enable pi
```

Generates `~/.pi/agent/extensions/caveman-native.js`.

Claude Code plugin only:

```text
/plugin marketplace add JuliusBrussee/caveman
/plugin install caveman@caveman
```

Useful commands:

```bash
caveman status        # what is enabled
caveman learn         # where tokens go
caveman stats         # how much was saved
caveman doctor        # what is misconfigured
```

### The catch: no proxy when your provider is not on the list

In OpenCode, `caveman enable opencode` only routes the `openai`, `anthropic`, and `opencode-go` providers. With anything else, such as a local gateway like `magpie`, requests go straight upstream, with no proxy compression and no counting; `caveman status` prints a warning.

Rules injection and tool-output rewriting from the plugin still run, but the "read less" benchmark's 42.9% cheaper sessions depends on the proxy layer. A provider outside the list does not get that.

Use `caveman doctor opencode` to see which hooks are actually active.

---

## Which to pick

Install ponytail first. It does not touch your provider, works on any supported agent, and the worst case is no savings.

For caveman, run `caveman doctor opencode` (or the equivalent for your agent) and check that your provider is routed before installing. If it is not, treat caveman as a rules plus tool-output compression plugin, not as the README's savings figure.

Both modify agent config and read local logins. Install only from the official repos and npm package above.

---

## Limits

- Model choice and task difficulty affect the bill more than either tool.
- No public benchmark for running both together.
- Several caveman items (Auto, token waste fixes, prompt cache warming) are marked not measured in its README, and routing custom providers like magpie is untested.
