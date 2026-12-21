---
title: "RSCode, VSCodium, or Zed: three ways off VS Code"
description: "RSCode rebuilds VS Code in Rust, VSCodium strips Microsoft's build, and Zed is a separate native editor; for large projects pick RSCode or Zed"
pubDatetime: 2026-12-21T00:00:00Z
modDatetime: 2026-12-21T00:00:00Z
draft: false
tags:
  - Editor
  - Rust
  - VSCode
  - Linux
lang: en
---

Microsoft's VS Code release carries its own license, telemetry, and Marketplace configuration; it is not the same as the MIT-licensed source. If you want off that build, the three practical routes are RSCode, VSCodium, and Zed.

To keep VS Code settings, shortcuts, and most extensions, try RSCode first. For a stable build with no Microsoft telemetry or branding, use VSCodium. If you are willing to change editor ecosystems, use Zed. On large projects, RSCode and Zed both start faster and use much less memory than VS Code; between them, RSCode starts faster and Zed uses less memory. Facts below come from official repos and releases as of 2026-12-21.

---

## RSCode: VS Code 1.151 rebuilt in Rust

Repo: [rokartur/rscode](https://github.com/rokartur/rscode), Apache-2.0, not affiliated with Microsoft.

It reimplements the VS Code 1.151.0 workbench, editor, and services in Rust with GPUI. Extensions run unmodified in VS Code's extension host, with Bun as the runtime; the default gallery is Open VSX, and you can add other galleries as stores.

Current release is v1.151.0.5 (2026-12-21), for macOS, Linux, and Windows:

```bash
# macOS
brew install --cask rscode
```

```bash
# Linux, needs curl and Python 3.10+
curl -fsSL https://rscode.app/install | python3 -I -
```

```powershell
# Windows PowerShell, needs curl and Python 3.10+
curl.exe -fsSL https://rscode.app/install | py -3 -I -
```

Download installers only from [GitHub Releases](https://github.com/rokartur/rscode/releases) or [rscode.app](https://rscode.app/). `rscode.dev` and `rscode.org` are not affiliated with the project.

Limits:

- AI features, Microsoft services, telemetry, Remote, and Tunnels are left out by design. If you need Copilot or remote development, do not switch to RSCode.
- The compatibility ledger covers 442 parts of VS Code: 419 match upstream 1:1 and 23 have gaps, mostly webviews, editor/browser, SCM, and terminal.
- Linux webviews require X11. The current Windows release is x64 only; ARM64 remains on v1.151.0.3.

---

## VSCodium: the stable VS Code build

Repo: [VSCodium/vscodium](https://github.com/VSCodium/vscodium).

It is not a fork: scripts build Microsoft's vscode source into binaries without Microsoft branding, telemetry, or the Microsoft license. UI and extension mechanics match VS Code; it still runs on Electron.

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

Extensions default to [Open VSX](https://open-vsx.org/), not Microsoft Marketplace. Extensions published only on Microsoft Marketplace do not appear in the default gallery; check for an alternative before switching if your workflow relies on them.

Best for keeping VS Code behavior unchanged while dropping Microsoft's build and telemetry.

---

## Zed: a different native editor

Repo: [zed-industries/zed](https://github.com/zed-industries/zed), GPL-3.0-or-later with Apache-2.0 components.

Zed is written in Rust with GPUI by the creators of Atom and Tree-sitter. Collaboration (channels, shared screen and code, voice), AI tools, terminal, and LSP are built in. Client telemetry can be disabled in settings; hosted AI and collaboration require sending the relevant data to their services.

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

Zed is not a VS Code shell:

- Its extension system is separate and smaller; VS Code extensions do not install.
- It imports VS Code settings, but not extensions or keybindings. Vim and Helix modes are available in settings.
- macOS requires 12.0+; Windows requires 64-bit Windows 10 1903+ or Windows 11; Linux supports x86_64 and aarch64 and needs a Vulkan 1.3 driver, desktop portals, and system glibc.

Best if you want a new native editor with built-in collaboration and can live without many VS Code-only extensions.

---

## Large projects, startup, and memory

RSCode's benchmark from 2026-12-20 opened the VS Code 1.151.0 checkout (21,627 files) on an Apple M1 Max with 32 GiB RAM and macOS 27.3. Each editor got 5 measured runs after a warm-up, with AI features disabled and a warm file cache. Numbers are from the [project's benchmark](https://github.com/rokartur/rscode/blob/main/port/results/project/benchmark.md):

| Metric | RSCode 1.151.0.5 | VS Code 1.151.1 | Zed 1.33.0 |
| :--- | ---: | ---: | ---: |
| Ready (s) | 2.46 | 14.40 | 4.57 |
| Idle CPU (% of a core) | 0.1% | 0.6% | 0.3% |
| Peak footprint (MiB) | 240 | 1210 | 200 |
| Footprint at 90 s (MiB) | 223 | 730 | 173 |
| RSS at 90 s (MiB) | 322 | 1373 | 226 |

- On this large repo, peak footprint for RSCode and Zed is under a quarter of VS Code's, and both stay under half at 90 s.
- RSCode reaches ready fastest and has the lowest idle CPU. It carries a separate Bun extension host (85 MiB), so its memory is higher than Zed's.
- Zed has the lowest memory in this run. RSCode's performance doc uses Zed as a baseline and allows RSS only up to 1.2x Zed's.
- RSCode's internal gates also require typing in a 50,000-line TypeScript file to stay under 16 ms at p95. Opening very large single files and search time have no public budget yet. Zed 1.33 improved multibuffer editing performance and capped high memory use when a single file has more than 10,001 search matches.

---

## Which to pick

- Migrating an existing VS Code setup or working in large repos daily: prefer RSCode. Fall back to VSCodium if you hit a gap; it still runs on Electron and does not get the same resource drop as RSCode and Zed.
- Depending on Copilot, Microsoft proprietary extensions, or Remote: stay on official VS Code. RSCode omits AI and remote by design, and VSCodium does not get Marketplace-only extensions by default.
- Want a different, lighter native editor or care most about memory: Zed, accepting that VS Code extensions do not carry over.

---

## Notes

- Versions and install commands change; check each official repo.
- Startup and memory figures come from RSCode's own benchmark on a 21,627-file project, not an independent review; very large single files, cold caches, and different extension sets will produce different results.
