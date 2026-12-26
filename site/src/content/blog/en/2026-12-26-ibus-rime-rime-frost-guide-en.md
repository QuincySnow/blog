---
title: "ibus-rime + rime-frost: a Rime dictionary with rebuilt word frequencies"
description: "Install rime-frost on Linux with ibus-rime: add the engine, find the user directory, drop the files in, redeploy. The download URL and the verify filenames differ from Rime Ice"
pubDatetime: 2026-12-26T00:00:00Z
modDatetime: 2026-12-26T00:00:00Z
draft: false
tags:
  - Linux
  - Rime
  - IBus
  - Input Method
  - Tutorial
lang: en
---

rime-frost ([rime-frost](https://github.com/gaboolic/rime-frost)) forked off an older Rime Ice commit and rebuilt character and word frequencies from a separate corpus, dropping a large batch of rare words along the way. It installs the same way as [Rime Ice](/blog/posts/zh/2026-11-22-ibus-rime-rime-ice-guide): `ibus-rime` + unpack into the user directory + redeploy. Only the download URL and the file list differ; no step is frost-specific.

The steps below assume the IBus frontend and work on any Linux distribution; switching frontend only changes the user directory.

---

## Three steps<span id="overview"></span>

1. Install `ibus-rime` and add Rime as an input source.
2. Download the frost repo ZIP and unpack it into `~/.config/ibus/rime`.
3. Redeploy: restart `ibus-daemon` and switch to Rime once.

---

## Step 1: install ibus-rime<span id="install"></span>

### Package per distro

| Distro | Command |
| --- | --- |
| Arch / Manjaro / EndeavourOS | `sudo pacman -S ibus-rime` |
| Debian / Ubuntu / Linux Mint / Pop!\_OS | `sudo apt install ibus-rime` |
| Fedora | `sudo dnf install ibus-rime` |
| openSUSE Tumbleweed / Leap | `sudo zypper install ibus-rime` |
| Gentoo | `sudo emerge ibus-rime` |
| Solus | `sudo eopkg install ibus-rime` |
| NixOS | `i18n.inputMethod.ibus.engines = [ pkgs.ibus-engines.rime ];` |

IBus is the default input framework on GNOME and is usually already installed. Check the engine:

```bash
ibus list-engine | grep -i rime
# expect: rime - Rime
```

If there is no output, confirm `ibus-daemon` is running: `pgrep -a ibus-daemon`. If it is not, run `ibus-daemon -drx`.

### Add Rime as an input source

- **GNOME**: Settings → Keyboard → Input Sources → Add → Chinese (China) → **Rime**.
- **Other desktops**: `ibus-setup` → Input Method → Add → Chinese → Rime.

To switch to Rime temporarily:

```bash
ibus engine rime
```

If candidates appear, the engine and framework are fine; the active scheme is still the stock朙月拼音, not frost.

---

## Step 2: download rime-frost and replace the user directory<span id="rime-frost"></span>

### Download

rime-frost **has no `full.zip` release asset and no NUAA mirror** like Rime Ice. The official README installs by downloading the repo ZIP (Code → Download ZIP) or the `source-code.zip` from releases:

```bash
curl -L -o ~/Downloads/rime-frost-master.zip \
  https://github.com/gaboolic/rime-frost/archive/refs/heads/master.zip
```

A separate release asset, `rime-frost-schemas.zip` (release 1.0.6, 2026-11-23), contains schema files only and no dictionaries. **Do not use it as the full package**; download the repo ZIP for a normal install.

### Find your Rime user directory

| Frontend | User directory |
| --- | --- |
| **IBus (this guide)** | `~/.config/ibus/rime` |
| Fcitx5 (desktop) | `~/.local/share/fcitx5/rime` |
| Weasel (Windows) | `%APPDATA%\Rime` |
| Squirrel (macOS) | `~/Library/Rime` |

### Put it in

For a fresh install, unpack the repo ZIP at the root of the user directory and flatten the extra `rime-frost-master/` layer GitHub adds:

```bash
RIME_DIR="$HOME/.config/ibus/rime"
mkdir -p "$RIME_DIR"

unzip -o ~/Downloads/rime-frost-master.zip -d "$RIME_DIR"

# GitHub archives add one top-level folder; move its contents to the root
shopt -s dotglob
mv "$RIME_DIR/rime-frost-master"/* "$RIME_DIR/"
rmdir "$RIME_DIR/rime-frost-master"

ls "$RIME_DIR/rime_frost.schema.yaml" "$RIME_DIR/default.yaml"
```

`default.yaml` must sit directly in `~/.config/ibus/rime/`, or Rime misses the config without an error.

**Only if Rime Ice was installed before**: both use `cn_dicts/` and same-named dictionary files, so overwriting mixes the two sets of dictionaries. Back up the old directory and unpack into a clean one:

```bash
RIME_DIR="$HOME/.config/ibus/rime"
mv "$RIME_DIR" "$RIME_DIR.bak.$(date +%Y%m%d-%H%M%S)"
mkdir -p "$RIME_DIR"
# then unpack and flatten as above
```

### Filenames differ from Rime Ice

| Rime Ice | rime-frost |
| --- | --- |
| `rime_ice.schema.yaml` | `rime_frost.schema.yaml` |
| `rime_ice.dict.yaml` | `rime_frost.dict.yaml` |
| `cn_dicts/` | `cn_dicts/` and `cn_dicts_cell/` |

The `default.yaml` in frost lists `rime_frost` (full pinyin) plus `rime_frost_double_pinyin`, `..._flypy`, `..._abc` and other double-pinyin schemes. Press F4 or `Ctrl+\`` to open the scheme menu. `*.custom.yaml` files are your own patches; do not overwrite them on upgrade.

---

## Step 3: redeploy<span id="deploy"></span>

Rime has not compiled the dictionaries yet, so deploy once.

With an IBus tray icon (XFCE, Cinnamon, some KDE): right-click → **重新部署 / Deploy**.

**GNOME or no tray**:

```bash
ibus-daemon -drx
ibus engine rime
```

The first deploy compiles dictionaries and takes a few seconds to a minute. Input may not respond during it. It is done when `build/` and compiled `.bin` files appear:

```bash
ls "$RIME_DIR/build" | head
# expect rime_frost.schema.*.bin and similar
```

If it does not take effect:

1. Run `ibus-daemon -drx` again.
2. `rm -rf "$RIME_DIR/build"` and trigger deploy again.
3. Check `$RIME_DIR/trash/`. If a YAML file has bad indentation (tabs in particular), Rime moves it to `trash/` and quietly falls back to defaults.

After deploying, F4 should list 白霜拼音.

---

## Cell dictionaries: included by default

frost has an extra `cn_dicts_cell/` directory split by domain: `computer.dict.yaml` (computing/internet), `game.dict.yaml` (game names), and others. They are **already listed in `rime_frost.dict.yaml`'s `import_tables`**, so they load after unpack and redeploy; nothing to mount yourself.

To add your own dictionary (a game's proper nouns, say), create `rime_frost_cell.dict.yaml` with `name: rime_frost_cell`, list the tables you want under `import_tables:`, and point the scheme at it in `rime_frost.custom.yaml`:

```yaml
# rime_frost.custom.yaml
patch:
  translator/dictionary: rime_frost_cell
```

Save and redeploy.

Editing `rime_frost.dict.yaml` directly also works, but **an upgrade overwrites it**.

---

## Notes<span id="notes"></span>

**Still seeing朙月拼音?** The archive was unpacked with the extra directory layer; flatten it as shown above so `default.yaml` sits at the user directory root.

**Slow download?** frost has no NUAA mirror like Rime Ice; GitHub is direct. Clone instead if the ZIP is slow: `git clone --depth 1 https://github.com/gaboolic/rime-frost.git`.

**Do I need a model?** No. frost runs without a `.gram` model; adding one means `librime-plugin-octagram` plus a model file, which is a separate setup.

**Updating?** frost has no `full.zip` and no official auto-update. Re-download the ZIP and overwrite, keeping your own words and `*.custom.yaml` files.

---

## Related<span id="related"></span>

- [ibus-rime + Rime Ice (雾凇拼音)](/blog/posts/zh/2026-11-22-ibus-rime-rime-ice-guide): the same process for Rime Ice, which downloads a [full.zip](https://github.com/iDvel/rime-ice/releases/latest/download/full.zip).
