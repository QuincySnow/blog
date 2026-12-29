---
title: "Bottles 里 Cheat Engine 切中文界面不生效？加一个 --LANG 参数"
description: "在 Bottles 容器里装好 Cheat Engine 并放入简体中文语言包后，设置里选中文、改 language.ini 都不生效，重启还是英文。排查一圈后发现，关键是给 CE 加启动参数 --LANG zh_CN。"
pubDatetime: 2026-12-29T14:30:00+08:00
draft: false
tags:
  - Linux
  - Bottles
  - Wine
  - Cheat Engine
  - 游戏
lang: zh
---

在 Linux 上用 Bottles 跑 Windows 游戏，想挂 Cheat Engine（CE）改数值。CE 有官方简体中文语言包，但把语言包放进容器、设置里选了简体中文、重启之后界面还是英文。排查了几轮，最后靠一个启动参数解决。

## 背景

- 系统：Ubuntu/Debian 系，`LANG=zh_CN.UTF-8`
- Bottles：Flatpak 版，游戏和 CE 装在同一个名为 `Games` 的容器里（修改器必须和游戏在同一个 Wine 前缀里，否则看不到游戏进程）
- CE 安装路径（Linux 侧）：
  `~/.var/app/com.usebottles.bottles/data/bottles/bottles/Games/drive_c/Program Files/Cheat Engine/`

金山游侠、FPE、GameMaster 都是 32 位时代的产物，64 位系统上跑不起来，自己搜数值基本只剩 CE。

## 第一步：放语言包（必要但不充分）

官方安装包默认不带中文包，需要自己把简体中文语言包放进 CE 目录的 `languages/` 文件夹。语言包来源用官网 cheatengine.org 下载页的 Translations 区，或官方 GitHub 仓库 `cheat-engine/cheat-engine` 里的 `Cheat Engine/bin/languages/`，不要下各种网盘整合包。

我下载的语言包解压后文件夹名是 `zh`，里面是 `.po` 文件（`cheatengine-x86_64.po`、`lclstrconsts.po` 等）和 `name.txt`（内容为「简体中文」）。放好后在 CE 设置里选简体中文，重启——还是英文。

## 排查过程

### 1. 文件夹名和 language.ini 对不对齐

CE 的 `languages/language.ini` 里有一行：

```ini
[Language]
PreferedLanguage=zh
```

文件夹叫 `zh`、ini 写 `zh`，看起来对齐了，但没用。把文件夹改名为 `zh_CN`、ini 改为 `PreferedLanguage=zh_CN`：

```bash
cd ~/.var/app/com.usebottles.bottles/data/bottles/bottles/Games/drive_c/"Program Files"/"Cheat Engine"/languages
mv zh zh_CN
sed -i 's/PreferedLanguage=zh$/PreferedLanguage=zh_CN/' language.ini
```

重启，还是英文。

### 2. po 文件名和 exe 对不对齐

CE 按 exe 名找翻译文件：运行 `cheatengine-x86_64.exe` 就加载 `cheatengine-x86_64.po`。新版 CE 还有 `cheatengine-x86_64-SSE4-AVX2.exe`，如果启动的是它，po 名对不上也会回退英文。保险起见复制一份：

```bash
cp -n zh_CN/cheatengine-x86_64.po zh_CN/cheatengine-x86_64-SSE4-AVX2.po
```

我启动的是普通 exe，这条排除。

### 3. 语言包本身有没有问题

```bash
cat zh_CN/name.txt
grep -m3 -A1 'msgid "File"' zh_CN/cheatengine-x86_64.po
```

`name.txt` 是「简体中文」，po 里 `"File"` 也确实译成了「文件」。注册表（容器里的 `user.reg`）里系统语言是 `CHS`，也没有存旧的语言设置。文件层面全对齐，还是英文。

### 4. language.ini 的注释给了线索

回头看 `language.ini` 开头的注释：

```ini
;If the --LANG parameter OR the LANG environment variable are not set and this inifile
;is present in this folder it will be used to pick the language.
```

CE 选语言的优先级是：**`--LANG` 启动参数 > `LANG` 环境变量 > `language.ini`**。ini 只是最后兜底。我系统 `LANG=zh_CN.UTF-8`，理论上应该直接命中 `languages/zh_CN/`，但实测没有。推测是 Bottles 里启动的 `Cheat Engine.exe` 启动器再拉起真正的 `cheatengine-x86_64.exe` 时，语言信息在中间层丢了（具体机制未深挖）。

## 解决方法：加启动参数

在 Bottles 里点 CE 程序右边的 ⋮，在启动选项/参数（Launch Options / Arguments）里填：

```text
--LANG zh_CN
```

重启 CE，界面变成简体中文。

## 总结

在 Bottles/Wine 里给 CE 切中文，需要三件套一起：

1. 中文语言包放进 `languages/zh_CN/`（文件夹名必须是 `zh_CN`，里面直接是 `.po` 文件，不要多套一层）
2. `language.ini` 里 `PreferedLanguage=zh_CN`（注意拼写只有一个 r，值和文件夹名一字不差）
3. Bottles 里给 CE 程序加启动参数 `--LANG zh_CN`，缺了它前两步都不生效

CE 和游戏必须在同一个 Bottles 容器里运行。CE 的全局热键在 Wine 下基本失效，锁定数值要切窗口手动点，游戏建议开无边框窗口。联网/多人游戏不要用修改器，会封号。
