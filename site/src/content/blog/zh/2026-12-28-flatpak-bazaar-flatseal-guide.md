---
title: "Flatpak 怎么装、怎么管：Bazaar 装应用，Flatseal 管权限"
description: "安装 Flatpak 与 Flathub 后，用 Bazaar 浏览安装 Flatpak 应用，用 Flatseal 查看和收紧每个应用的权限"
pubDatetime: 2026-12-28T00:00:00Z
modDatetime: 2026-12-28T00:00:00Z
draft: false
featured: true
tags:
  - Linux
  - Flatpak
  - Desktop
lang: zh
---

Flatpak 把应用和依赖打包在沙箱里运行，配置好 Flathub 后常用桌面软件大多能一条命令安装。图形界面下，浏览和安装用 Bazaar，查看和调整权限用 Flatseal。

## 安装 Flatpak 和 Flathub

1. 用发行版包管理器安装 Flatpak：

| 发行版 | 命令 |
| --- | --- |
| Arch / Manjaro / EndeavourOS | `sudo pacman -S flatpak` |
| Debian / Ubuntu / Linux Mint / Pop!\_OS | `sudo apt install flatpak` |
| Fedora | `sudo dnf install flatpak` |
| openSUSE Tumbleweed / Leap | `sudo zypper install flatpak` |

2. 添加 Flathub 仓库并刷新索引：

```bash
flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo
flatpak update
```

3. 注销重新登录或重启系统，让环境变量和桌面入口生效。之后 `flatpak remotes` 应列出 `flathub`。

默认安装到系统级，需要 root。只给当前用户安装时加 `--user`，例如 `flatpak install --user flathub <应用 ID>`。

## 用 Bazaar 安装和管理应用

Bazaar 是面向 GNOME 的 Flatpak 应用商店，当前版本 0.10.2，源码在 2026-08-18 迁到 GNOME GitLab。

```bash
flatpak install flathub io.github.kolunmi.Bazaar
flatpak run io.github.kolunmi.Bazaar
```

- 搜索、排队安装多个应用，安装期间可以继续浏览。
- 查看应用声明的权限。
- 登录 Flathub 账号同步收藏。
- 管理 Flatpak remote；0.10.0 起 Flatpak 版也支持用户级 remote。
- 提供 GNOME Shell 搜索，KDE 可另装 krunner 插件。

安装、更新、卸载也可以在终端完成：

```bash
flatpak search <关键词>
flatpak list --app
flatpak update
flatpak uninstall --delete-data <应用 ID>
```

## 用 Flatseal 管理权限

Flatseal 是图形化的 Flatpak 权限覆盖工具，当前版本 2.4.1。

```bash
flatpak install flathub com.github.tchx84.Flatseal
flatpak run com.github.tchx84.Flatseal
```

1. 打开 Flatseal，在左侧选择应用。
2. 按需修改权限。改动写入用户级 overrides，作用等同 `flatpak override`；应用构建时声明的默认权限不会被改写。
3. 重启应用让改动生效。改坏了点 Reset 恢复默认。
4. 用 `flatpak override --show --user <应用 ID>` 查看当前覆盖项。

需要重点看的权限：

- **Filesystem**：`All user files` 允许读写整个家目录，范围最大。只需要处理下载文件的应用，单独加 `~/Downloads` 即可。
- **Network**：不需要联网的本地工具可以关掉网络权限。
- **Socket**：X11 和 Wayland 是显示所需，关掉后应用无法打开窗口；PulseAudio 管音频。
- **Device**：`dri` 用于显卡渲染，`all` 暴露所有设备；不需要硬件加速或特殊外设时收紧。

Bazaar 自身需要访问 Flatpak 安装目录和 `org.freedesktop.Flatpak` D-Bus 才能装卸软件，不要把这些权限关掉。

参考：[Flathub Setup](https://flathub.org/setup)、[Flatpak Sandbox Permissions](https://docs.flatpak.org/en/latest/sandbox-permissions.html)、[Bazaar on Flathub](https://flathub.org/apps/io.github.kolunmi.Bazaar)、[Bazaar 源码](https://gitlab.gnome.org/World/bazaar)、[Flatseal on Flathub](https://flathub.org/apps/com.github.tchx84.Flatseal)、[Flatseal 文档](https://github.com/tchx84/Flatseal/blob/master/DOCUMENTATION.md)。
