---
title: "Use BrowserSkill over Playwright for browser automation"
description: "Playwright launches a fresh browser with no logins; BrowserSkill is an extension attached to the browser you already use. That is the difference on login walls, Cloudflare, and CAPTCHAs"
pubDatetime: 2026-12-25T00:00:00Z
modDatetime: 2026-12-25T00:00:00Z
draft: false
tags:
  - AI
  - Browser Automation
  - Tutorial
  - Firefox
lang: en
---

Playwright is generally no longer the recommendation for AI browser automation. Start with BrowserSkill: it lives in your browser and drives the real session you are already logged into.

Ranked by real browser, MCP, login state, and Linux support:

| Rank | Option | Real browser | MCP | Login state | Linux |
| --- | --- | --- | --- | --- | --- |
| 1 | BrowserSkill | Chrome / Firefox / Edge | Yes | Uses existing login | Yes |
| 2 | BrowserOS neo | Bundled Chromium browser | Native | You log in yourself | Yes |
| 3 | Browser MCP | Chrome / Brave / Edge | Native | Uses existing login | Yes |
| 4 | Playwright MCP | Chromium / Firefox / WebKit | Native | Configurable | Yes |
| 5 | Chrome DevTools MCP | Real Chrome | Native | Isolated profile or attach to existing browser | Yes |

Chrome DevTools MCP works on Linux; it needs Node.js LTS and current stable Chrome (or Chrome for Testing). On ARM64 Linux, use `chromium-browser` or Chrome for Testing. It launches an isolated profile by default; use `--browser-url` or `--user-data-dir` to reach your existing browser.

BrowserSkill repo: [Tencent/BrowserSkill](https://github.com/Tencent/BrowserSkill).

## The difference

**BrowserSkill**: an extension plus a local `bsk` CLI/daemon. It drives your everyday Chrome, Edge, or Firefox with your user profile: cookies, logins, extensions, proxy, system fonts and codecs, real fingerprint. Sites see the browser you normally use. Work runs in a separate Agent Window that stays visible, and you can take over at a CAPTCHA; existing tabs can be explicitly borrowed.

**Playwright**: launches its own fresh browser instance. Its bundled Firefox/Chromium is not the one installed on your system, it uses a new profile directory with no logins, and it carries automation signals (`navigator.webdriver`, CDP traces, headless fingerprints). Ordinary pages are fine; login walls, Cloudflare, CAPTCHAs, and strict anti-bot sites often block it outright. Missing media codecs, an uninherited proxy, or a version mismatch can also break it.

So the site is not broken. Playwright shows up as an anonymous new visitor; BrowserSkill shows up as your own session.

To get Playwright past those sites you at least need `launchPersistentContext` reusing the real Chrome user directory plus headed mode, and strict anti-bot sites can still detect automation. BrowserSkill's extension approach sidesteps the new-instance problem entirely.

## Install

You need three pieces: an AI agent, the `bsk` CLI, and the browser extension. The CLI ships the background daemon; the skill teaches the agent how to use it.

macOS / Linux:

```sh
curl -fsSL https://raw.githubusercontent.com/Tencent/BrowserSkill/main/install.sh | sh
export PATH="${BSK_INSTALL_DIR:-$HOME/.local/bin}:$PATH"
bsk --version
```

Windows PowerShell:

```powershell
irm https://raw.githubusercontent.com/Tencent/BrowserSkill/main/install.ps1 | iex
```

Install the extension from the [Chrome Web Store](https://chromewebstore.google.com/detail/hhcmgoofomhgciiibhipgmgkgnoenaoi) or Edge Add-ons. Firefox requires 153+ and the MV3 package from [GitHub Releases](https://github.com/Tencent/BrowserSkill/releases). Turn on the connection after installing.

Install the skill for your agent:

```sh
bsk install-skill
```

Non-interactive:

```sh
bsk install-skill --harness cursor --json
```

`bsk install-skill --list` shows the supported harnesses and paths. MCP clients can use `bsk install-skill --harness codex --mcp` to register the local stdio server as well.

Or let the agent install it:

```text
Set up browser-skill on this machine by following https://raw.githubusercontent.com/Tencent/BrowserSkill/main/AGENT_INSTALL.md
```

Check the connection:

```sh
bsk doctor
```

After the extension shows Connected, start a new agent session and confirm it can discover `browser-skill`. A passing `bsk doctor` does not prove the skill was discovered.

## Use it

Tell the agent:

```text
Use browser-skill to open https://example.com, summarize the page, and end the browser session when finished.
```

Clients with slash commands can use `/browser-skill` directly.

You can also call the CLI without an agent:

```sh
bsk session start --json
bsk navigate https://example.com --session <id>
bsk observe --session <id>
bsk session stop <id>
```

Firefox defaults to Standard Extension Mode with no browser restart or flags. Only `--trusted` input, `emulate`, and native recording require `bsk browser enhance --wait` to restart into Enhanced Mode; there `navigator.webdriver` becomes `true`, and the session prompts you to restore normal mode when it ends. Snap and Flatpak Firefox builds cannot restart into Enhanced Mode; use the official tarball or `.deb`/`.rpm`.

The earlier [Playwright MCP guide](/blog/posts/en/2026-03-13-first-use-playwright-en) still applies to ordinary pages; switch to BrowserSkill for sites that need your login state and real fingerprint.
