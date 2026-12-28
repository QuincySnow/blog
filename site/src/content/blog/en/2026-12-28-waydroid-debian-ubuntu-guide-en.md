---
title: "Install and use Waydroid on Debian and Ubuntu: run Android apps on the desktop"
description: "Install Waydroid on Debian/Ubuntu, initialize images, start a session, install APKs, enable multi-window mode, and fix common startup issues"
pubDatetime: 2026-12-28T00:00:00Z
modDatetime: 2026-12-28T00:00:00Z
draft: false
tags:
  - Linux
  - Android
  - Waydroid
  - Debian
  - Ubuntu
lang: en
---

Waydroid runs a full Android system in an LXC container, so Android apps show up as desktop windows and launcher entries. It requires a Wayland session and a kernel with the binder driver; GPUs without hardware acceleration fall back to software rendering.

## Check the environment

1. Run `echo $XDG_SESSION_TYPE`; it should print `wayland`. If it prints `x11`, log out and pick a Wayland session on the login screen (Ubuntu uses Wayland by default on Intel/AMD GPUs).
2. Run `modprobe binder_linux` and `lsmod | grep binder`; the second command should list `binder_linux`. If you get `Module binder_linux not found`, the kernel lacks binder support. Switch to the distribution default kernel or build a kernel with `CONFIG_ANDROID_BINDER_IPC`, otherwise startup fails with `Binder node "binder" for waydroid not found`.

## Install Waydroid

Pick the install method for your release:

| Release | Install method |
| --- | --- |
| Ubuntu 26.10+ / Debian 14+ | Included in the distro archive: `sudo apt install waydroid` |
| Debian 13 Trixie | After enabling backports: `sudo apt install -t trixie-backports waydroid` |
| Debian 12 / Ubuntu 22.04, 24.04 and older | Add the official repository, then `sudo apt install waydroid` |

Enable backports on Debian 13:

```bash
echo "deb http://deb.debian.org/debian trixie-backports main" | sudo tee /etc/apt/sources.list.d/trixie-backports.list
sudo apt update
```

Add the official repository on older releases:

```bash
sudo apt install curl ca-certificates -y
curl -s https://repo.waydro.id | sudo bash
sudo apt update
```

If the script cannot detect your release, pass the codename: `curl -s https://repo.waydro.id | sudo bash -s noble`. Supported values include `focal`, `jammy`, `noble`, `plucky`, `questing`, `bookworm`, `bullseye`, `trixie`, and `sid`.

Install the package and start the container service:

```bash
sudo apt install waydroid -y
sudo systemctl enable --now waydroid-container
```

## Initialize images

`waydroid init` downloads the LineageOS system image and vendor image to `/var/lib/waydroid/images`. The default is VANILLA (no Google services); use GAPPS if you want the Play Store:

```bash
sudo waydroid init
sudo waydroid init -s GAPPS   # use this for the Play Store
```

You can also launch Waydroid from the application menu and pick an image in the graphical setup.

## Start and use

1. Start the session and open the full Android UI:

```bash
waydroid session start
waydroid show-full-ui
```

2. Common commands:

```bash
waydroid status                    # check container and session state
waydroid app list                  # list installed apps
waydroid app install app.apk       # install an APK
waydroid app launch com.example.app
sudo waydroid upgrade              # update Android images
waydroid session stop
```

3. A GAPPS image shows a device-not-certified prompt the first time you open the Play Store. Get the Android ID:

```bash
sudo waydroid shell -- sh -c "sqlite3 /data/data/*/*/gservices.db 'select value from main where name = \"android_id\";'"
```

Register the printed number at https://www.google.com/android/uncertified, wait a few minutes, then run `waydroid session stop` and `waydroid session start`.

4. Enable multi-window mode so each app opens in its own desktop window: run `waydroid prop set persist.waydroid.multi_windows true`, then `waydroid session stop` and `waydroid show-full-ui`.

5. Run ARM-only APKs: the official docs note that such APKs do not run directly on x86_64 images. Install the `libndk` translation libraries with the community `waydroid_script`:

```bash
sudo apt install git lzip python3-venv -y
git clone https://github.com/casualsnek/waydroid_script
cd waydroid_script
python3 -m venv venv
venv/bin/pip install -r requirements.txt
sudo venv/bin/python3 main.py install libndk
```

## Troubleshooting

- If startup fails, check `waydroid log` and `waydroid logcat`.
- On NVIDIA or other GPUs without supported acceleration, edit `/var/lib/waydroid/waydroid.cfg` and add `ro.hardware.gralloc=default` and `ro.hardware.egl=swiftshader` under `[properties]`, then run `sudo waydroid upgrade -o`.
- If apps have no network access, allow DNS and DHCP in UFW and enable forwarding: `sudo ufw allow 53`, `sudo ufw allow 67`, `sudo ufw default allow FORWARD`.
- To reset or uninstall, run `waydroid session stop`, `sudo waydroid container stop`, and `sudo apt remove waydroid`, then reboot and clean up with `sudo rm -rf /var/lib/waydroid /home/.waydroid ~/waydroid ~/.share/waydroid ~/.local/share/applications/*aydroid* ~/.local/share/waydroid`.

References: [Waydroid Install Instructions](https://docs.waydro.id/usage/install-on-desktops), [Waydroid CLI](https://docs.waydro.id/usage/waydroid-command-line-options), [Waydroid troubleshooting](https://docs.waydro.id/debugging/troubleshooting), [waydroid_script](https://github.com/casualsnek/waydroid_script).
