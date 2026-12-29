---
title: "How to run Windows .exe games on Linux: Bottles and runner rankings"
description: "Steps to run .exe games in Bottles on Linux, plus tiered rankings for Soda, ProtoSoda, Proton-GE, Kron4ek and other runners"
pubDatetime: 2026-12-28T00:00:00Z
modDatetime: 2026-12-28T00:00:00Z
draft: false
featured: true
tags:
  - Linux
  - Gaming
  - Bottles
  - Wine
lang: en
---

Linux cannot execute a Windows .exe directly; it needs Wine, Proton, or the Steam Linux Runtime. For loose .exe files, Bottles is the most direct option. For games already in your Steam library, use Steam Proton instead of routing through Bottles.

## Pick the right entry point

- Steam games: force Proton under the game's Properties → Compatibility, or install GE-Proton.
- Epic, GOG, and similar stores: Heroic Games Launcher. Older game libraries and custom scripts: Lutris.
- Portable games, mod tools, and single .exe files: Bottles.
- Online games with kernel anti-cheat (Valorant, Apex, and similar): check ProtonDB and the vendor's notice first; a compatibility layer cannot bypass it.

## Run your first .exe with Bottles

1. Install the Flatpak build. The project officially maintains only the Flatpak package; enable Flathub first:

```bash
flatpak install flathub com.usebottles.bottles
flatpak run com.usebottles.bottles
```

2. Follow the first-run wizard to download components. When creating a bottle, choose the Gaming environment. It enables DXVK, Esync, and the discrete GPU, and installs d3dx9, d3dcompiler, and other common components.
3. Open the bottle, set Runner to Soda, and click **Run executable** to pick the .exe. For launch arguments, use the dropdown next to it and choose **Run with arguments**.
4. If the game reports a missing DLL or runtime, install the matching item under the bottle's Dependencies (for example `vcrun2022` or the required .NET version). Install only what the game actually asks for.
5. If it fails to launch, check the bottle's log page or run `flatpak run com.usebottles.bottles` from a terminal and reproduce the issue. The terminal prints output from both Bottles and Wine.

A working GPU driver and Vulkan are required. DXVK handles D3D9/10/11 and VKD3D handles D3D12. The Gaming environment enables DXVK and disables VKD3D by default; enable VKD3D in the bottle settings for DX12 games.

## Bottles runner rankings

Tiers are based on general game suitability, stability, compatibility, community feedback, and maintenance status, not peak frame rate alone. The component repository and release status below were checked on 2026-12-28.

| Tier | Runner | Base | Pros | Cons / risks | Best for |
| --- | --- | --- | --- | --- | --- |
| T0 | Soda | Valve Wine + Staging + Proton/TKG/GE patches | Bottles' main Wine runner with the deepest integration; newer builds include Adaptive Launch | Many experimental builds; very new Proton-only features may be missing | Default choice for Bottles programs and games |
| T0 | ProtoSoda | Soda ported to the Proton/UMU layout | Default UMU runner since Bottles 66; ProtoSoda 11.0-3 (2026-09-06) | Few builds; depends on UMU and Steam Runtime; not supported in older Bottles | Launching through UMU or Adaptive Launch |
| T1 | proton-GE | Proton Experimental + GE patches | Fast updates, GE-Proton11-20 (2026-12-26); strong compatibility for new games and plenty of community testing | Closer to a Steam environment, so non-Steam .exe files need UMU/Steam Runtime; old games and tools may differ | When Soda fails and you need the latest Proton fixes |
| T1 | Kron4ek | Upstream Wine + Staging, optional TkG/Proton patchset | Wide choice of versions and patch combinations; latest is 12.0-rc2 (2026-12-12) | You pick the build yourself; no full Proton/UMU integration | Specific Wine patches or TkG performance |
| T2 | Proton CachyOS | CachyOS custom Proton | Built for Steam and umu-launcher; stable builds in the component repo (2026-12-16) | Requires Steam Linux Runtime; limited advantage outside CachyOS and slightly higher regression risk | CachyOS users or people willing to run experiments |
| T2 | Caffe | Upstream Wine | Bottles' official runner that tracks WineHQ; latest caffe-10.0 (2026-08-09) | No Proton game patch set, so modern-game compatibility trails Soda | Latest WineHQ features or older software |
| T2 | Vaniglia | WineHQ + Staging | Closest to vanilla Wine with clean behavior; latest vaniglia-10.19 (2026-08-09) | No Proton game patches, so modern-game compatibility is average | Old games, light apps, or isolating patch effects |
| T3 | wine-GE | Legacy Wine-GE | Once widely used; final build Wine-GE-Proton8-26 (2024-02-04) | Repository archived on 2025-07-11 and unmaintained; the project moved to UMU/ProtoSoda | Avoid for new setups except to reproduce an old environment |
| T3 | Lutris runners | Legacy Wine builds maintained by Lutris | Can reproduce old scripts | Updates have stalled and they are detached from Bottles' current component chain | Not recommended for new bottles |
| — | Other Proton builds | Manually installed Proton/GE-Proton and similar | Pin a known version; flexible for debugging | You own all maintenance and compatibility issues | Pinning a verified version or isolating a compatibility issue |

## Troubleshooting

- **Black screen or crash**: switch the bottle's Runner to Proton-GE or ProtoSoda first; then verify `vulkaninfo --summary` lists your GPU. DXVK will not work without a Vulkan driver.
- **Missing DLL or component**: use the bottle's Dependencies instead of copying DLLs into system directories.
- **Old game errors**: switch to Vaniglia or Caffe and lower the Windows version in the bottle settings.
- **Low frame rate**: first confirm DXVK is active, then check whether the discrete GPU is being used. MangoHud and Gamescope can be installed as Flatpak extensions.
- **Online game won't connect**: if anti-cheat does not support Wine/Proton, there is no general workaround; wait for official support or use a native platform.

References: [Bottles Runners](https://usebottles.com/runners), [Bottles 66 release notes](https://github.com/bottlesdevs/Bottles/releases/tag/66.0), [Bottles components repository](https://github.com/bottlesdevs/components), [GE-Proton Releases](https://github.com/GloriousEggroll/proton-ge-custom/releases), [Kron4ek Wine-Builds](https://github.com/Kron4ek/Wine-Builds), [Proton-CachyOS](https://github.com/CachyOS/proton-cachyos), [wine-ge-custom (archived)](https://github.com/GloriousEggroll/wine-ge-custom).
