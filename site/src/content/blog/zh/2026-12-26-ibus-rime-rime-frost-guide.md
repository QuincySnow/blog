---
title: "ibus-rime + 白霜拼音：装一个重算过词频的 Rime 词库"
description: "在 Linux 上用 ibus-rime 装白霜拼音（rime-frost）：装引擎、下仓库 ZIP、清空用户目录、解压、重新部署；download 地址、验证文件名和雾凇不同"
pubDatetime: 2026-12-26T00:00:00Z
modDatetime: 2026-12-26T00:00:00Z
draft: false
tags:
  - Linux
  - Rime
  - IBus
  - 输入法
  - 教程
lang: zh
---

白霜拼音（[rime-frost](https://github.com/gaboolic/rime-frost)）从雾凇拼音的一个旧 commit 分出来，用另外训练的语料重新统计了字频和词频，删掉了大量冷僻词。它的安装和[雾凇拼音那篇](/blog/posts/zh/2026-11-22-ibus-rime-rime-ice-guide)同一条路：`ibus-rime` + 解压到用户目录 + 重新部署，区别只在下载地址和文件清单，三步里没有任何一步是白霜独有的。

下面的步骤在 IBus 前端上走，适用所有 Linux 发行版；换前端只换用户目录这一项。

---

## 三步总览<span id="overview"></span>

1. 装 `ibus-rime`，在输入源里加上 Rime。
2. 下载白霜的仓库 ZIP，解压到 `~/.config/ibus/rime`。
3. 重新部署：`ibus-daemon -drx` 后切一次 Rime。

---

## 第一步：装 ibus-rime<span id="install"></span>

### 各发行版的包

| 发行版 | 命令 |
| --- | --- |
| Arch / Manjaro / EndeavourOS | `sudo pacman -S ibus-rime` |
| Debian / Ubuntu / Linux Mint / Pop!\_OS | `sudo apt install ibus-rime` |
| Fedora | `sudo dnf install ibus-rime` |
| openSUSE Tumbleweed / Leap | `sudo zypper install ibus-rime` |
| Gentoo | `sudo emerge ibus-rime` |
| Solus | `sudo eopkg install ibus-rime` |
| NixOS | `i18n.inputMethod.ibus.engines = [ pkgs.ibus-engines.rime ];` |

`ibus` 本身是 GNOME 桌面的默认输入法框架，一般已经装着。装完确认引擎可见：

```bash
ibus list-engine | grep -i rime
# 期望：rime - Rime
```

没有输出就先确认 `ibus-daemon` 在跑：`pgrep -a ibus-daemon`；没跑就 `ibus-daemon -drx`。

### 把 Rime 加进输入源

- **GNOME**：设置 → 键盘 → 输入源 → 添加 → 汉语（中国）→ **Rime**。
- **其它桌面**：`ibus-setup` → Input Method → Add → Chinese → Rime。

临时切到 Rime 验证框架通了：

```bash
ibus engine rime
```

能出候选就说明引擎和框架都对了；此时排在前面的通常是 Rime 自带的朙月拼音，还没有装白霜。

---

## 第二步：下载白霜拼音并替换用户目录<span id="rime-frost"></span>

### 下载

白霜**没有雾凇那种 `full.zip` 发布包，也没有南京大学镜像**。官方 README 的手动安装就是下仓库压缩包（Code → Download ZIP），或者 releases 里的 `source-code.zip`：

```bash
curl -L -o ~/Downloads/rime-frost-master.zip \
  https://github.com/gaboolic/rime-frost/archive/refs/heads/master.zip
```

另有一个 releases 资产 `rime-frost-schemas.zip`（1.0.6 版，2026-11-23 发布），里面只是方案文件，不含词库，**别拿它当整包**。要完整装就下仓库 ZIP。

### 找到你的 Rime 用户目录

| 前端 | 用户目录 |
| --- | --- |
| **IBus（本文）** | `~/.config/ibus/rime` |
| Fcitx5（桌面） | `~/.local/share/fcitx5/rime` |
| 小狼毫 Weasel（Windows） | `%APPDATA%\Rime` |
| 鼠须管 Squirrel（macOS） | `~/Library/Rime` |

### 清空再解压

白霜 README 只说「解压到如下路径即可」，没强制清空。**但如果你以前装过雾凇，就得清**：两套的 `cn_dicts/`、`cn_dicts_cell/`、词库文件同名，直接盖上去会互相污染，雾凇也会读到白霜的词库。从空目录或雾凇切过来，就整目录备份后换干净目录：

```bash
RIME_DIR="$HOME/.config/ibus/rime"

# 1. 备份旧目录（第一次装时可能不存在，失败无所谓）
mv "$RIME_DIR" "$RIME_DIR.bak.$(date +%Y%m%d-%H%M%S)" 2>/dev/null

# 2. 建一个干净的用户目录
mkdir -p "$RIME_DIR"

# 3. 解压白霜，文件全部落在用户目录根下
unzip -o ~/Downloads/rime-frost-master.zip -d "$RIME_DIR"

# 4. 确认文件在：多一层 rime-frost-master/ 目录不行
ls "$RIME_DIR" | head
# 应能看到 default.yaml、rime_frost.schema.yaml、rime_frost.dict.yaml、cn_dicts/、cn_dicts_cell/ 等
```

解压后会多出 `rime-frost-master/` 这一层目录（GitHub 归档 ZIP 的固定结构），**把里面的文件挪到 `RIME_DIR` 根下**，`default.yaml` 必须直接在 `~/.config/ibus/rime/` 里，多一层 Rime 就找不到配置且不会报错。确认完可以删掉那层：

```bash
if [ -d "$RIME_DIR/rime-frost-master" ]; then
  shopt -s dotglob
  mv "$RIME_DIR/rime-frost-master"/* "$RIME_DIR/"
  rmdir "$RIME_DIR/rime-frost-master"
fi
ls "$RIME_DIR/rime_frost.schema.yaml" "$RIME_DIR/default.yaml"
```

### 白霜与雾凇的验证文件名不同

| 雾凇 | 白霜 |
| --- | --- |
| `rime_ice.schema.yaml` | `rime_frost.schema.yaml` |
| `rime_ice.dict.yaml` | `rime_frost.dict.yaml` |
| `cn_dicts/` | `cn_dicts/`、`cn_dicts_cell/`（多了细胞词库目录） |

白霜的 `default.yaml` 里 `schema_list` 是 `rime_frost`（全拼）加上 `rime_frost_double_pinyin`、`..._flypy`、`..._abc` 等双拼方案；按 F4 或 `Ctrl+\`` 呼出方案菜单可以切。`rime_frost.schema.yaml` 和 `default.yaml` 之外的 `*.custom.yaml` 是你自己的补丁，升级时记得别覆盖。

---

## 第三步：重新部署<span id="deploy"></span>

文件就位后 Rime 还没编译词库，得部署一次。

有 IBus 托盘图标（XFCE、Cinnamon、部分 KDE）：右键图标 → **重新部署 / Deploy**。

**GNOME 或没有托盘**：

```bash
ibus-daemon -drx
ibus engine rime
```

首次部署要编译词库，**几秒到一分钟**都正常，期间输入没反应别以为卡死了。完成了用户目录下会出现 `build/` 和一堆 `.bin`：

```bash
ls "$RIME_DIR/build" | head
# 出现 rime_frost.schema.*.bin 之类的编译产物
```

部署后没生效，依次试：

1. 再跑一次 `ibus-daemon -drx`；
2. `rm -rf "$RIME_DIR/build"` 后重新触发部署；
3. 看 `$RIME_DIR/trash/`——白霜的 YAML 缩进写错（尤其用了 Tab）时，Rime 会把出错的配置文件丢进 `trash/` 并悄悄退回默认配置。

部署完按 F4 呼出方案菜单，确认能看到「白霜拼音」。

---

## 可选：白霜自带的细胞词库

白霜比雾凇多一个 `cn_dicts_cell/` 目录，按领域拆了词库：`cn_dicts_cell/computer.dict.yaml`（计算机、互联网相关）、`cn_dicts_cell/game.dict.yaml`（游戏名）等。它们不是自动全装的，要看你 `rime_frost.dict.yaml` 里的 `import_tables` 列了哪些；想新增就把对应路径加进 `import_tables`，再重新部署。

`import_tables` 写的是词库名，不是文件路径。想挂自己的词库，做法是复制 `rime_frost.dict.yaml` 改名成 `rime_frost_cell.dict.yaml`，`name:` 改成 `rime_frost_cell`，在 `import_tables:` 下追加 `cn_dicts_cell/computer` 之类；然后让白霜方案改用这个主词库，在 `rime_frost.custom.yaml` 里写：

```yaml
# rime_frost.custom.yaml
patch:
  translator/dictionary: rime_frost_cell
```

保存后重新部署。

直接改 `rime_frost.dict.yaml`（加 `import_tables` 行）是白霜 README 给的路子，但**升级时会被覆盖**；上面的 `*.custom.yaml` 和独立词库文件不会被覆盖，改 `rime_frost.dict.yaml` 只在你不想多一个主文件时才用。

---

## 常见问题<span id="notes"></span>

**解压后还是朙月拼音？** 你解压出了多一层目录，`default.yaml` 没落在用户目录根下。按上面的 `mv` 挪平。

**下载慢？** 白霜没有雾凇那个南京大学镜像，只能直连 GitHub；网络差就自己在能访问 GitHub 的环境下好再传过去，或者用 `git clone --depth 1 https://github.com/gaboolic/rime-frost.git`。

**白霜要不要额外装模型？** 不装也能用。白霜 README 提到没带语法模型也能跑；想要`.gram` 模型得另外装 `librime-plugin-octagram` 并下载官方模型，那是另一套配置。

**怎么更新词库？** 白霜没有 `full.zip`，也没有官方自动更新。更新就是重新下载 ZIP 解压覆盖；但你自己加过的词、改过的 `*.custom.yaml` 要保留，覆盖前先看一遍。

---

## 相关阅读<span id="related"></span>

- [ibus-rime + 雾凇拼音](/blog/posts/zh/2026-11-22-ibus-rime-rime-ice-guide)：同一套流程的雾凇版本，下载地址走 [full.zip](https://github.com/iDvel/rime-ice/releases/latest/download/full.zip)。
- 其余词库和评测现状不在本篇范围，装完自己用常用词试，比看榜准。
