---
title: "浏览器自动化用 BrowserSkill，别用 Playwright"
description: "Playwright 每次启动一个没有登录态的全新浏览器，BrowserSkill 用扩展接上你正在用的浏览器；登录墙、Cloudflare、验证码的区别就在这里"
pubDatetime: 2026-12-25T00:00:00Z
modDatetime: 2026-12-25T00:00:00Z
draft: false
tags:
  - AI
  - 浏览器自动化
  - 教程
  - Firefox
lang: zh
---

一般情况下不推荐再用 Playwright 做 AI 浏览器自动化。首选用 BrowserSkill；它挂在浏览器里，用的是你已登录的真实会话。

按真实浏览器、MCP、登录状态和 Linux 支持排一遍：

| 排名 | 方案 | 真实浏览器 | MCP | 登录状态 | Linux |
| --- | --- | --- | --- | --- | --- |
| 1 | BrowserSkill | Chrome / Firefox / Edge | 支持 | 使用现有登录 | 支持 |
| 2 | BrowserOS neo | 自带 Chromium 浏览器 | 原生 | 自己登录 | 支持 |
| 3 | Browser MCP | Chrome / Brave / Edge | 原生 | 使用现有登录 | 支持 |
| 4 | Playwright MCP | Chromium / Firefox / WebKit | 原生 | 可配置 | 支持 |
| 5 | Chrome DevTools MCP | 真实 Chrome | 原生 | 独立 Profile 或连接既有浏览器 | 支持 |

Chrome DevTools MCP 在 Linux 上可以用，要求 Node.js LTS 和当前稳定版 Chrome（或 Chrome for Testing）；ARM64 Linux 用 `chromium-browser` 或 Chrome for Testing。它默认起独立 Profile，用 `--browser-url` 或 `--user-data-dir` 才能接已有浏览器。

BrowserSkill 仓库：[Tencent/BrowserSkill](https://github.com/Tencent/BrowserSkill)。

## 差别

**BrowserSkill**：扩展加本地 `bsk` CLI/daemon。驱动你日常用的 Chrome、Edge 或 Firefox，用的是你的用户配置：cookies、登录态、扩展、代理、系统字体和编解码器、真实指纹。网站看到的就是你平时在用的浏览器。任务跑在单独的 Agent Window 里，页面可见，人机验证可以直接接管；现有标签页也能显式借给它。

**Playwright**：自己启动一个全新的独立浏览器实例。它自带的 Firefox/Chromium 不是系统里那份，默认用全新的配置目录，没有登录态，还带自动化特征（`navigator.webdriver`、CDP 痕迹、headless 指纹）。普通页面没问题；登录墙、Cloudflare、验证码、风控严格的站点经常直接拦掉。缺少媒体编解码器、代理没继承、版本和站点不匹配也会失败。

所以不是网站坏了。Playwright 拿的是一个匿名新访客身份，BrowserSkill 拿的是你本人的真实会话。

Playwright 要过这些站，至少得改成 `launchPersistentContext` 复用真实 Chrome 用户目录加 headed 模式；风控强的站点仍能识别自动化。BrowserSkill 的扩展方案绕开了"新开实例"这层问题。

## 安装

需要 AI agent、`bsk` CLI 和浏览器扩展三样。CLI 带后台 daemon，skill 教 agent 怎么用。

macOS / Linux：

```sh
curl -fsSL https://raw.githubusercontent.com/Tencent/BrowserSkill/main/install.sh | sh
export PATH="${BSK_INSTALL_DIR:-$HOME/.local/bin}:$PATH"
bsk --version
```

Windows PowerShell：

```powershell
irm https://raw.githubusercontent.com/Tencent/BrowserSkill/main/install.ps1 | iex
```

扩展从 [Chrome Web Store](https://chromewebstore.google.com/detail/hhcmgoofomhgciiibhipgmgkgnoenaoi) 或 Edge Add-ons 安装；Firefox 需要 153+，用 [GitHub Releases](https://github.com/Tencent/BrowserSkill/releases) 的 MV3 包。装好后打开连接开关。

给 agent 装 skill：

```sh
bsk install-skill
```

非交互方式：

```sh
bsk install-skill --harness cursor --json
```

`bsk install-skill --list` 列出支持的 harness 和路径。MCP 客户端可以用 `bsk install-skill --harness codex --mcp` 顺带注册本地 stdio server。

也可以直接让 agent 自己装：

```text
Set up browser-skill on this machine by following https://raw.githubusercontent.com/Tencent/BrowserSkill/main/AGENT_INSTALL.md
```

验证连接：

```sh
bsk doctor
```

扩展页显示 Connected 后，新开一个 agent 会话确认它能看到 `browser-skill`。`bsk doctor` 通过不代表 skill 已被发现。

## 使用

对 agent 说：

```text
Use browser-skill to open https://example.com, summarize the page, and end the browser session when finished.
```

支持斜杠命令的客户端可以直接用 `/browser-skill`。

不用 agent 也能调用 CLI：

```sh
bsk session start --json
bsk navigate https://example.com --session <id>
bsk observe --session <id>
bsk session stop <id>
```

Firefox 默认是标准扩展模式，不需要重启浏览器或加参数。只有 `--trusted` 输入、`emulate`、原生录屏才需要 `bsk browser enhance --wait` 重启进 Enhanced Mode；这时 `navigator.webdriver` 为 `true`，会话结束会提示恢复普通模式。Snap 和 Flatpak 的 Firefox 不支持重启进 Enhanced Mode，用官方 tarball 或 `.deb`/`.rpm`。

之前的 [首次使用 Playwright MCP 完整指南](/blog/posts/zh/2026-03-13-first-use-playwright) 对普通页面依然有效；需要登录态和真实指纹的站点换 BrowserSkill。
