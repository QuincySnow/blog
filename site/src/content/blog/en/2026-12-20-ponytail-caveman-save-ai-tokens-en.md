---
title: "Cut AI coding tokens with ponytail and caveman"
description: "Two install-and-forget tools: ponytail makes the agent write less code, caveman makes it say less and read less. Install commands and limits included"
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

Most of an AI coding bill comes from the agent writing too much, saying too much, and reading too much. ponytail and caveman handle the first two and the third, and both work once installed.

Both sets of savings numbers come from the projects' own benchmarks, not independent reviews. Treat them as indicative.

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

It scans local agents and logins, shows what it will change, and waits for confirmation. After that plain `claude`, `codex`, `opencode` run in caveman mode.

Claude Code plugin only:

```text
/plugin marketplace add JuliusBrussee/caveman
/plugin install caveman@caveman
```

OpenCode only:

```bash
npx -y github:JuliusBrussee/caveman -- --only opencode
```

Writes `~/.config/opencode/plugins/caveman/`, `opencode.json`, and `AGENTS.md`. Add `--allow-git=root` on npm 12+.

Pi only:

```bash
caveman enable pi
```

Generates `~/.pi/agent/extensions/caveman-native.js`. To route OpenCode requests through caveman as well, run `caveman enable opencode`; it only routes the `openai`, `anthropic`, and `opencode-go` providers.

Useful commands:

```bash
caveman status        # what is enabled
caveman learn         # where tokens go
caveman stats         # how much was saved
caveman doctor        # what is misconfigured
```

Its "read less" benchmark reports 42.9% cheaper sessions across 32 tasks, 32/32 passed. The short-answer voice alone moves cost the least; most savings come from compressing input and avoiding repeated reads.

---

## Which to pick

Install both. ponytail controls how much code gets written; caveman controls how much context the model reads and how much it says. They work at different layers.

If you only install one: pick ponytail when bloated, hard-to-maintain code is the problem; pick caveman when long sessions burn tokens fast and command output is noisy.

Both modify agent config and read local logins. Install only from the official repos and npm package above. Do not trust same-name copies elsewhere.

---

## Limits

- Model choice and task difficulty affect the bill more than either tool. Do not expect half off.
- No public benchmark for running both together.
- Some caveman features (Auto, cache warming) depend on its account or provider features, and the README marks several items as "not yet measured".
