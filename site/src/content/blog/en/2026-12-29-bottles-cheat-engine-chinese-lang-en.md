---
title: "Cheat Engine stays in English under Bottles? Add a --LANG argument"
description: "After installing Cheat Engine in a Bottles container and adding the Simplified Chinese language pack, selecting Chinese in settings and editing language.ini still leaves the UI in English after restart. The fix is the --LANG zh_CN launch argument."
pubDatetime: 2026-12-29T14:30:00+08:00
draft: false
tags:
  - Linux
  - Bottles
  - Wine
  - Cheat Engine
  - Gaming
lang: en
---

Running Windows games on Linux with Bottles and attaching Cheat Engine (CE) to edit values. CE ships an official Simplified Chinese language pack, but after copying it into the container, choosing Simplified Chinese in settings, and restarting, the UI was still English. A launch argument fixed it.

## Setup

- OS: Ubuntu/Debian, `LANG=zh_CN.UTF-8`
- Bottles: Flatpak, game and CE in the same container named `Games` (a trainer must run in the same Wine prefix as the game, or it cannot see the game process)
- CE path on Linux:
  `~/.var/app/com.usebottles.bottles/data/bottles/bottles/Games/drive_c/Program Files/Cheat Engine/`

金山游侠, FPE, and GameMaster are 32-bit era tools and do not run on 64-bit systems; CE is the practical option for scanning values manually.

## Step 1: add the language pack (necessary, not sufficient)

The official installer does not include Chinese by default. Copy the Simplified Chinese pack into the CE `languages/` folder. Get it from the Translations section on cheatengine.org or from `Cheat Engine/bin/languages/` in the official `cheat-engine/cheat-engine` GitHub repo, not from random file-sharing bundles.

My downloaded pack extracted to a folder named `zh`, containing `.po` files (`cheatengine-x86_64.po`, `lclstrconsts.po`, etc.) and `name.txt` (contents: 「简体中文」). Selecting Simplified Chinese in CE settings and restarting still left the UI in English.

## Troubleshooting

### 1. Check the folder name against language.ini

CE's `languages/language.ini` contains:

```ini
[Language]
PreferedLanguage=zh
```

Folder `zh`, ini `zh`, apparently aligned, still no effect. Rename the folder to `zh_CN` and set the ini to `PreferedLanguage=zh_CN`:

```bash
cd ~/.var/app/com.usebottles.bottles/data/bottles/bottles/Games/drive_c/"Program Files"/"Cheat Engine"/languages
mv zh zh_CN
sed -i 's/PreferedLanguage=zh$/PreferedLanguage=zh_CN/' language.ini
```

Restarted, still English.

### 2. Check the po filename against the exe

CE looks up translations by exe name: `cheatengine-x86_64.exe` loads `cheatengine-x86_64.po`. Newer CE builds also ship `cheatengine-x86_64-SSE4-AVX2.exe`; if that is what launches, the po name will not match and CE falls back to English. Copy one just in case:

```bash
cp -n zh_CN/cheatengine-x86_64.po zh_CN/cheatengine-x86_64-SSE4-AVX2.po
```

I was launching the regular exe, so this was ruled out.

### 3. Check the language pack itself

```bash
cat zh_CN/name.txt
grep -m3 -A1 'msgid "File"' zh_CN/cheatengine-x86_64.po
```

`name.txt` says 「简体中文」, and `"File"` in the po is translated as 「文件」. The system language in the registry (`user.reg` in the container) is `CHS`, with no stale language setting. Everything on disk matched, still English.

### 4. The comment in language.ini pointed to the cause

The header comment in `language.ini` reads:

```ini
;If the --LANG parameter OR the LANG environment variable are not set and this inifile
;is present in this folder it will be used to pick the language.
```

CE picks the language in this order: **`--LANG` argument > `LANG` environment variable > `language.ini`**. The ini is only a fallback. My `LANG=zh_CN.UTF-8` should have matched `languages/zh_CN/` directly, but did not. My guess is the language value gets lost when Bottles launches the `Cheat Engine.exe` launcher, which then starts `cheatengine-x86_64.exe` (I did not trace that mechanism).

## Fix: add the launch argument

In Bottles, click ⋮ next to the CE program and fill in the launch options / arguments field:

```text
--LANG zh_CN
```

Restart CE, and the UI is in Simplified Chinese.

## Summary

To switch CE to Chinese under Bottles/Wine, all three are needed:

1. Copy the Chinese pack into `languages/zh_CN/` (folder name must be `zh_CN`, `.po` files directly inside, no extra nested folder)
2. Set `PreferedLanguage=zh_CN` in `language.ini` (note the single `r` in the key, and the value must match the folder name exactly)
3. Add `--LANG zh_CN` to the CE launch arguments in Bottles; without it the first two do nothing

CE and the game must run in the same Bottles container. CE global hotkeys mostly do not work under Wine, so lock values by switching to its window and clicking manually; borderless windowed mode is recommended for games. Do not use a trainer in online or multiplayer games, it can get you banned.
