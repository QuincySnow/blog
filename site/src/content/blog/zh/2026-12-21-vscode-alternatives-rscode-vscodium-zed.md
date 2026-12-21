---
title: "RSCode、VSCodium、Zed：VS Code 之外的三个选择"
description: "RSCode 用 Rust 重写 VS Code，VSCodium 去掉微软构建，Zed 是另一套原生编辑器；大型项目优先 RSCode 或 Zed"
pubDatetime: 2026-12-21T00:00:00Z
modDatetime: 2026-12-21T00:00:00Z
draft: false
tags:
  - Editor
  - Rust
  - VSCode
  - Linux
lang: zh
---

VS Code 的官方发布版带微软 license、遥测和 Marketplace 配置，和它的 MIT 源码不是一回事。不想继续用官方构建，可以换 RSCode、VSCodium 或 Zed。

要保留 VS Code 的设置、快捷键和大部分扩展，先试 RSCode；只想换掉微软构建、要求稳定，用 VSCodium；愿意换一套编辑器生态，用 Zed。打开大型项目时，RSCode 和 Zed 的启动和内存占用都明显低于 VS Code；两者之间 RSCode 启动更快，Zed 内存更低。以下信息以 2026-12-21 的官方仓库和 release 为准。

---

## RSCode：Rust 重写的 VS Code 1.151

仓库：[rokartur/rscode](https://github.com/rokartur/rscode)，Apache-2.0，与微软无关。

它把 VS Code 1.151.0 的 workbench、编辑器和 services 用 Rust + GPUI 重写。扩展不改代码，仍跑在 VS Code 的扩展宿主里，运行时换成 Bun；默认扩展市场是 Open VSX，也能自己添加其它 gallery。

当前版本 v1.151.0.5（2026-12-21），支持 macOS、Linux、Windows：

```bash
# macOS
brew install --cask rscode
```

```bash
# Linux，需要 curl 和 Python 3.10+
curl -fsSL https://rscode.app/install | python3 -I -
```

```powershell
# Windows PowerShell，需要 curl 和 Python 3.10+
curl.exe -fsSL https://rscode.app/install | py -3 -I -
```

安装包只从 [GitHub Releases](https://github.com/rokartur/rscode/releases) 或 [rscode.app](https://rscode.app/) 下载。`rscode.dev` 和 `rscode.org` 与项目无关。

限制：

- 明确不做 AI 功能、微软服务、遥测、Remote 和 Tunnels。要用 Copilot 或远程开发，别换 RSCode。
- 兼容台账覆盖 VS Code 442 个部分，419 个与上游 1:1，23 个有缺口，集中在 webview、editor/browser、SCM 和终端。
- Linux 的 webview 需要 X11。当前 Windows 版本只提供 x64，ARM64 留在 v1.151.0.3。

---

## VSCodium：最稳的 VS Code 构建

仓库：[VSCodium/vscodium](https://github.com/VSCodium/vscodium)。

它不是 fork：仓库用脚本把微软的 vscode 源码构建成去掉微软品牌、遥测和微软 license 的二进制。界面和扩展机制与 VS Code 一致，底层仍是 Electron。

```bash
# macOS
brew install --cask vscodium
```

```powershell
# Windows
winget install -e --id VSCodium.VSCodium
```

```bash
# Linux Flatpak
flatpak install flathub com.vscodium.codium
```

扩展默认来自 [Open VSX](https://open-vsx.org/)，不是 Microsoft Marketplace。只发布在 Microsoft Marketplace 的扩展在默认列表里搜不到；依赖这类专有扩展的工作流，装 VSCodium 前先确认替代插件存在。

适合想把 VS Code 操作习惯原样保留、只去掉微软构建和遥测的人。

---

## Zed：另一套原生编辑器

仓库：[zed-industries/zed](https://github.com/zed-industries/zed)，GPL-3.0-or-later，部分组件 Apache-2.0。

Zed 由 Atom 和 Tree-sitter 的作者用 Rust + GPUI 从头写的编辑器。内置协作（频道、共享屏幕和代码、语音）、AI 工具、终端和 LSP；客户端遥测可在设置里关掉，AI 和协作走托管服务时需要上传对应数据。

```bash
# macOS
brew install --cask zed
```

```bash
# Linux
curl -f https://zed.dev/install.sh | sh
```

```powershell
# Windows
winget install -e --id ZedIndustries.Zed
```

Zed 不是 VS Code 的替代壳：

- 扩展系统独立，目录比 VS Code 小，不能安装 VS Code 扩展。
- 可以导入 VS Code 设置，但不导入扩展和键位映射；Vim 和 Helix 模式可在设置里开。
- macOS 要求 12.0+；Windows 要求 64 位 Windows 10 1903+ 或 Windows 11；Linux 支持 x86_64 和 aarch64，需要 Vulkan 1.3 驱动、桌面 portal 和系统 glibc。

适合愿意换生态、想要原生性能或内置协作，且不依赖大量 VS Code 专属扩展的人。

---

## 大型项目、启动和内存

RSCode 仓库 2026-12-20 的基准打开 VS Code 1.151.0 仓库（21,627 个文件），Apple M1 Max、32 GiB、macOS 27.3，各跑 5 次取中位数，关闭 AI 功能，文件缓存已预热。数据来自[项目自测](https://github.com/rokartur/rscode/blob/main/port/results/project/benchmark.md)：

| 指标 | RSCode 1.151.0.5 | VS Code 1.151.1 | Zed 1.33.0 |
| :--- | ---: | ---: | ---: |
| 就绪（秒） | 2.46 | 14.40 | 4.57 |
| 空闲 CPU（单核占比） | 0.1% | 0.6% | 0.3% |
| 峰值内存（MiB） | 240 | 1210 | 200 |
| 90 秒内存（MiB） | 223 | 730 | 173 |
| 90 秒 RSS（MiB） | 322 | 1373 | 226 |

- 大型仓库下 RSCode 和 Zed 的峰值内存都不到 VS Code 的四分之一，90 秒时也低于其中一半。
- RSCode 就绪最快，空闲 CPU 最低；它带独立的 Bun 扩展宿主（85 MiB），所以内存高于 Zed。
- Zed 在这组数据里内存最低。RSCode 的性能文档把 Zed 当作基准，RSS 只允许到 Zed 的 1.2 倍。
- RSCode 的门槛还要求 5 万行 TypeScript 文件编辑 p95 小于 16 ms；打开超大单文件和搜索时间暂无公开预算。Zed 1.33 改进了多缓冲区编辑性能，并限制了单文件搜索匹配超过 10,001 条时的高内存占用。

---

## 怎么选

- 现有 VS Code 项目直接迁移，或常开大型仓库：优先 RSCode。遇到缺口再退回 VSCodium；后者仍是 Electron，资源占用没有 RSCode 和 Zed 这一档的下降。
- 依赖 Copilot、微软专有扩展或 Remote：留在官方 VS Code。RSCode 明确不做 AI 和远程，VSCodium 默认也拿不到仅上架 Marketplace 的扩展。
- 想换一套更轻的原生编辑器，或最在意内存：Zed，但要接受扩展和插件不能直接从 VS Code 搬过去。

---

## 说明

- 版本和安装命令会变，以各自官方仓库为准。
- 启动和内存数字来自 RSCode 仓库对 21,627 个文件项目的自测，不是独立评测；超大单文件、冷缓存和不同扩展组合的结果会不同。
