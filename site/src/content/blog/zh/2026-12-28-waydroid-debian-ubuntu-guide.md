---
title: "Debian 和 Ubuntu 安装使用 Waydroid：桌面里跑 Android 应用"
description: "在 Debian/Ubuntu 上安装 Waydroid，初始化镜像，启动会话，安装 APK，开启多窗口并处理常见启动问题"
pubDatetime: 2026-12-28T00:00:00Z
modDatetime: 2026-12-28T00:00:00Z
draft: false
tags:
  - Linux
  - Android
  - Waydroid
  - Debian
  - Ubuntu
lang: zh
---

Waydroid 用 LXC 容器运行完整 Android 系统，Android 应用直接出现在桌面和启动器里。要求 Wayland 会话和带 binder 驱动的内核；显卡不支持硬件加速时退回软件渲染。

## 确认环境

1. 运行 `echo $XDG_SESSION_TYPE`，输出应为 `wayland`。显示 `x11` 时先注销，在登录界面切换到 Wayland 会话（Ubuntu 在 Intel/AMD 显卡上默认就是 Wayland）。
2. 运行 `modprobe binder_linux` 和 `lsmod | grep binder`，第二条应列出 `binder_linux`。报 `Module binder_linux not found` 说明内核没启用 binder，需要换发行版默认内核或自编译带 `CONFIG_ANDROID_BINDER_IPC` 的内核，否则启动会报 `Binder node "binder" for waydroid not found`。

## 安装 Waydroid

按系统版本选安装方式：

| 系统 | 安装方式 |
| --- | --- |
| Ubuntu 26.10+ / Debian 14+ | 系统源已收录：`sudo apt install waydroid` |
| Debian 13 Trixie | 启用 backports 后：`sudo apt install -t trixie-backports waydroid` |
| Debian 12 / Ubuntu 22.04、24.04 等旧版本 | 先添加官方仓库，再 `sudo apt install waydroid` |

Debian 13 启用 backports：

```bash
echo "deb http://deb.debian.org/debian trixie-backports main" | sudo tee /etc/apt/sources.list.d/trixie-backports.list
sudo apt update
```

旧版本添加官方仓库：

```bash
sudo apt install curl ca-certificates -y
curl -s https://repo.waydro.id | sudo bash
sudo apt update
```

脚本识别失败时手动指定代号：`curl -s https://repo.waydro.id | sudo bash -s noble`。支持 `focal`、`jammy`、`noble`、`plucky`、`questing`、`bookworm`、`bullseye`、`trixie`、`sid` 等。

安装并启动容器服务：

```bash
sudo apt install waydroid -y
sudo systemctl enable --now waydroid-container
```

## 初始化镜像

`waydroid init` 把 LineageOS 系统镜像和 vendor 镜像下载到 `/var/lib/waydroid/images`。默认 VANILLA（无 Google 服务），要 Play 商店用 GAPPS：

```bash
sudo waydroid init
sudo waydroid init -s GAPPS   # 需要 Play 商店时用这条
```

也可以从应用菜单打开 Waydroid，用图形界面选择镜像并下载。

## 启动和使用

1. 启动会话并打开完整 Android 界面：

```bash
waydroid session start
waydroid show-full-ui
```

2. 常用命令：

```bash
waydroid status                    # 查看容器和会话状态
waydroid app list                  # 列出已安装应用
waydroid app install app.apk       # 安装 APK
waydroid app launch com.example.app
sudo waydroid upgrade              # 更新 Android 镜像
waydroid session stop
```

3. GAPPS 镜像首次打开 Play 商店会提示设备未认证。先获取 Android ID：

```bash
sudo waydroid shell -- sh -c "sqlite3 /data/data/*/*/gservices.db 'select value from main where name = \"android_id\";'"
```

把输出的数字填到 https://www.google.com/android/uncertified，等几分钟后执行 `waydroid session stop` 和 `waydroid session start`。

4. 开启多窗口模式，让每个应用以独立桌面窗口打开：运行 `waydroid prop set persist.waydroid.multi_windows true`，再执行 `waydroid session stop` 和 `waydroid show-full-ui`。

5. 运行 ARM 专用 APK：官方说明这类 APK 在 x86_64 镜像上不能直接运行，用社区脚本 `waydroid_script` 安装 `libndk` 转译库：

```bash
sudo apt install git lzip python3-venv -y
git clone https://github.com/casualsnek/waydroid_script
cd waydroid_script
python3 -m venv venv
venv/bin/pip install -r requirements.txt
sudo venv/bin/python3 main.py install libndk
```

## 常见问题

- 启动失败先看 `waydroid log` 和 `waydroid logcat`。
- NVIDIA 或不支持 GPU 加速的环境：编辑 `/var/lib/waydroid/waydroid.cfg`，在 `[properties]` 下加 `ro.hardware.gralloc=default` 和 `ro.hardware.egl=swiftshader`，然后执行 `sudo waydroid upgrade -o`。
- 应用连不上网：UFW 执行 `sudo ufw allow 53`、`sudo ufw allow 67`、`sudo ufw default allow FORWARD`。
- 重置或卸载：依次执行 `waydroid session stop`、`sudo waydroid container stop`、`sudo apt remove waydroid`，重启后清理 `sudo rm -rf /var/lib/waydroid /home/.waydroid ~/waydroid ~/.share/waydroid ~/.local/share/applications/*aydroid* ~/.local/share/waydroid`。

参考：[Waydroid Install Instructions](https://docs.waydro.id/usage/install-on-desktops)、[Waydroid CLI](https://docs.waydro.id/usage/waydroid-command-line-options)、[Waydroid 故障排查](https://docs.waydro.id/debugging/troubleshooting)、[waydroid_script](https://github.com/casualsnek/waydroid_script)。
