---
title: "Linux 怎么玩 Windows exe 游戏：Bottles 与 Runner 排行榜"
description: "用 Bottles 在 Linux 跑 exe 游戏的步骤，以及 Soda、ProtoSoda、Proton-GE、Kron4ek 等 Runner 的分档与依据"
pubDatetime: 2026-12-28T00:00:00Z
modDatetime: 2026-12-28T00:00:00Z
draft: false
featured: true
tags:
  - Linux
  - Gaming
  - Bottles
  - Wine
lang: zh
---

Linux 不能直接执行 exe，要靠 Wine、Proton 或 Steam Linux Runtime 兼容层。散装 exe 用 Bottles 最直接；Steam 库里的游戏直接用 Steam Proton，不必绕 Bottles。

## 先选对入口

- Steam 游戏：在游戏属性的兼容性里强制使用 Proton，或装 GE-Proton。
- Epic、GOG 等平台：Heroic Games Launcher；老游戏库和自定义脚本：Lutris。
- 绿色版游戏、Mod 工具、单个 exe：Bottles。
- 带内核级反作弊的网游（Valorant、Apex 等）：先查 ProtonDB 和厂商公告，兼容层绕不过去。

## 用 Bottles 跑第一个 exe

1. 安装 Flatpak 版。官方只维护 Flatpak 包，需要先启用 Flathub：

```bash
flatpak install flathub com.usebottles.bottles
flatpak run com.usebottles.bottles
```

2. 按首次启动向导下载组件。新建瓶子选 Gaming 环境，它会开启 DXVK、Esync 和独显调用，并装好 d3dx9、d3dcompiler 等常用组件。
3. 进入瓶子，Runner 选 Soda，点 **Run executable** 选 exe。需要启动参数时用旁边的下拉菜单选 **Run with arguments**。
4. 提示缺 DLL 或运行库，到瓶子的 Dependencies 里装对应项（如 `vcrun2022`、`.NET` 对应版本）。只装游戏真正提示缺少的，不要一次全装。
5. 启动不了就在瓶子页面看日志，或在终端运行 `flatpak run com.usebottles.bottles` 后复现问题，终端会同时打印 Bottles 和 Wine 的输出。

装完显卡驱动和 Vulkan 是前提。DXVK 负责 D3D9/10/11，VKD3D 负责 D3D12；Gaming 环境默认开 DXVK、关 VKD3D，需要 DX12 的游戏再到瓶子设置里打开 VKD3D。

## Bottles Runner 排行榜

按通用游戏适用性、稳定性、兼容性、社区反馈和维护状态分档，不只看帧率。以下是 2026-12-28 核对的组件仓库与 release 状态。

| 档位 | Runner | 基础 | 优点 | 缺点 / 风险 | 适合场景 |
| --- | --- | --- | --- | --- | --- |
| T0 | Soda | Valve Wine + Staging + Proton/TKG/GE 补丁 | Bottles 主推的 Wine runner，集成度最高；新版带 Adaptive Launch | 实验构建多；依赖很新的 Proton 特性时覆盖不到 | Bottles 普通程序与游戏首选 |
| T0 | ProtoSoda | 把 Soda 移植到 Proton/UMU 布局 | Bottles 66 起作为 UMU 默认 runner；ProtoSoda 11.0-3（2026-09-06） | 构建少，依赖 UMU 和 Steam Runtime；旧版 Bottles 不支持 | 使用 UMU 或 Adaptive Launch 启动时 |
| T1 | proton-GE | Proton 实验版 + GE 补丁 | 更新快，GE-Proton11-20（2026-12-26）；新游戏兼容性和社区测试多 | 更贴近 Steam 环境，非 Steam exe 要走 UMU/Steam Runtime；老游戏和工具可能有差异 | Soda 跑不动、需要最新 Proton 修复时 |
| T1 | Kron4ek | 上游 Wine + Staging，可选 TkG/Proton patchset | 版本和补丁组合多，最新到 12.0-rc2（2026-12-12） | 要自己挑构建；没有 Proton/UMU 整套集成 | 需要特定 Wine 补丁或 TkG 性能时 |
| T2 | Proton CachyOS | CachyOS 定制 Proton | 面向 Steam 和 umu-launcher，组件仓库有稳定构建（2026-12-16） | 依赖 Steam Linux Runtime；在非 CachyOS 上优势有限，回归风险略高 | CachyOS 用户或愿意对比实验 |
| T2 | Caffe | 上游 Wine | Bottles 官方 runner，紧跟 WineHQ；最新 caffe-10.0（2026-08-09） | 没有 Proton 游戏补丁集，现代游戏兼容性不如 Soda | 需要最新 WineHQ 特性或跑旧软件 |
| T2 | Vaniglia | WineHQ + Staging | 最接近原生 Wine，行为干净；最新 vaniglia-10.19（2026-08-09） | 缺 Proton 游戏补丁，现代游戏兼容性一般 | 老游戏、轻量应用、排除补丁干扰 |
| T3 | wine-GE | 旧 Wine-GE | 曾经广泛使用；最后版本 Wine-GE-Proton8-26（2024-02-04） | 仓库 2025-07-11 已归档，停止维护；官方转向 UMU/ProtoSoda | 不建议新用，除非复现旧环境 |
| T3 | Lutris runners | Lutris 维护的旧 Wine 构建 | 可复现旧脚本 | 更新停滞，与 Bottles 当前组件链脱节 | 不建议在新瓶使用 |
| — | 其他 Proton 构建 | 手动安装的 Proton/GE-Proton 等 | 可固定版本、灵活排查 | 维护和兼容性全靠自己 | 固定已验证版本、定位兼容问题 |

## 常见问题

- **黑屏或闪退**：先在瓶子设置里换 Runner 试 Proton-GE 或 ProtoSoda；再确认 `vulkaninfo --summary` 能列出显卡，缺 Vulkan 驱动时 DXVK 不会工作。
- **缺 DLL / 组件**：用瓶子的 Dependencies，不要往系统目录塞 DLL。
- **老游戏报错**：换 Vaniglia 或 Caffe，并在瓶子设置里调低 Windows 版本。
- **帧率低**：先确认在用 DXVK，再看是否走了独显；MangoHud 和 Gamescope 可从 Flatpak 扩展安装。
- **联网游戏进不去**：反作弊不支持 Wine/Proton 时没有通用解法，等官方支持或换原生平台。

参考：[Bottles Runners](https://usebottles.com/runners)、[Bottles 66 发布说明](https://github.com/bottlesdevs/Bottles/releases/tag/66.0)、[Bottles 组件仓库](https://github.com/bottlesdevs/components)、[GE-Proton Releases](https://github.com/GloriousEggroll/proton-ge-custom/releases)、[Kron4ek Wine-Builds](https://github.com/Kron4ek/Wine-Builds)、[Proton-CachyOS](https://github.com/CachyOS/proton-cachyos)、[wine-ge-custom（已归档）](https://github.com/GloriousEggroll/wine-ge-custom)。
