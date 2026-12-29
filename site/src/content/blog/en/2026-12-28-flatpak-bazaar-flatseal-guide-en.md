---
title: "Flatpak setup and management: install apps with Bazaar, control permissions with Flatseal"
description: "After installing Flatpak and Flathub, use Bazaar to browse and install Flatpak apps and Flatseal to review and tighten each app's permissions"
pubDatetime: 2026-12-28T00:00:00Z
modDatetime: 2026-12-28T00:00:00Z
draft: false
featured: true
tags:
  - Linux
  - Flatpak
  - Desktop
lang: en
---

Flatpak packages an app and its dependencies to run in a sandbox, and once Flathub is configured most common desktop apps install with one command. For a graphical workflow, use Bazaar to browse and install apps, and Flatseal to review and adjust permissions.

## Install Flatpak and Flathub

1. Install Flatpak with your distribution's package manager:

| Distribution | Command |
| --- | --- |
| Arch / Manjaro / EndeavourOS | `sudo pacman -S flatpak` |
| Debian / Ubuntu / Linux Mint / Pop!\_OS | `sudo apt install flatpak` |
| Fedora | `sudo dnf install flatpak` |
| openSUSE Tumbleweed / Leap | `sudo zypper install flatpak` |

2. Add the Flathub remote and refresh the index:

```bash
flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo
flatpak update
```

3. Log out and back in, or reboot, so environment variables and desktop entries take effect. `flatpak remotes` should then list `flathub`.

Installs go to the system installation by default and need root. Add `--user` to install only for the current user, for example `flatpak install --user flathub <app-id>`.

## Install and manage apps with Bazaar

Bazaar is a Flatpak app store for GNOME. The current version is 0.10.2, and its source moved to GNOME GitLab on 2026-08-18.

```bash
flatpak install flathub io.github.kolunmi.Bazaar
flatpak run io.github.kolunmi.Bazaar
```

- Search and queue multiple installs while you keep browsing.
- View the permissions an app requests.
- Sign in to Flathub to sync favorites.
- Manage Flatpak remotes; since 0.10.0 the Flatpak build also supports user remotes.
- Provides GNOME Shell search; KDE users can install the separate krunner plugin.

You can also install, update, and remove apps from a terminal:

```bash
flatpak search <query>
flatpak list --app
flatpak update
flatpak uninstall --delete-data <app-id>
```

## Control permissions with Flatseal

Flatseal is a graphical tool for Flatpak permission overrides. The current version is 2.4.1.

```bash
flatpak install flathub com.github.tchx84.Flatseal
flatpak run com.github.tchx84.Flatseal
```

1. Open Flatseal and select an app on the left.
2. Change permissions as needed. Changes are saved as user-level overrides, the same as `flatpak override`; defaults declared when the app was built are not rewritten.
3. Restart the app for changes to take effect. If something breaks, press Reset to restore defaults.
4. Inspect the current overrides with `flatpak override --show --user <app-id>`.

Permissions worth checking:

- **Filesystem**: `All user files` grants read-write access to the entire home directory, the broadest scope. For an app that only handles downloads, add just `~/Downloads`.
- **Network**: local tools that do not need the internet can have network access removed.
- **Socket**: X11 and Wayland are required for display; disabling both prevents the app from opening a window. PulseAudio controls audio.
- **Device**: `dri` enables GPU rendering and `all` exposes every device; tighten these when hardware acceleration or special peripherals are not needed.

Bazaar itself needs access to the Flatpak installation directories and the `org.freedesktop.Flatpak` D-Bus service to install and remove software, so do not disable those permissions.

References: [Flathub Setup](https://flathub.org/setup), [Flatpak Sandbox Permissions](https://docs.flatpak.org/en/latest/sandbox-permissions.html), [Bazaar on Flathub](https://flathub.org/apps/io.github.kolunmi.Bazaar), [Bazaar source](https://gitlab.gnome.org/World/bazaar), [Flatseal on Flathub](https://flathub.org/apps/com.github.tchx84.Flatseal), [Flatseal documentation](https://github.com/tchx84/Flatseal/blob/master/DOCUMENTATION.md).
