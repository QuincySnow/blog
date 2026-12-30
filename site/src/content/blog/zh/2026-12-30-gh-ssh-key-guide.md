---
title: "一条命令用 gh 配好 GitHub SSH 密钥"
description: "gh auth login --git-protocol ssh 会生成密钥、上传公钥并切好 git 协议；已登录时用 gh ssh-key add 单独添加。"
pubDatetime: 2026-12-30T17:00:00+08:00
draft: false
tags:
  - GitHub
  - SSH
  - Git
  - CLI
lang: zh
---

没配过 SSH 密钥的机器，跑一条命令就行：

```bash
gh auth login --git-protocol ssh
```

交互里一路回车：生成新密钥选 Yes，passphrase 可留空，Title 用默认的 `GitHub CLI`，最后在浏览器完成登录。

`gh` 会做完三件事：在 `~/.ssh/` 生成 ed25519 密钥，上传公钥，把 git 协议设为 SSH。

验证：

```bash
ssh -T git@github.com
```

首次连接输入 `yes` 信任主机指纹。成功输出：

```text
Hi <用户名>! You've successfully authenticated, but GitHub does not provide shell access.
```

## 已经登录过 gh

先确认权限里有 `admin:public_key`，没有就补：

```bash
gh auth status
gh auth refresh -s admin:public_key
```

生成并上传公钥：

```bash
ssh-keygen -t ed25519 -C "你的 GitHub 邮箱"
gh ssh-key add ~/.ssh/id_ed25519.pub --title "Windows 台式机"
```

`ssh-keygen` 的保存路径直接回车。`--title` 是网页上显示的设备名。

## 管理已有密钥

```bash
gh ssh-key list
gh ssh-key delete <ID> --yes
```

`<ID>` 是列表里每条前面的数字。不写 `--yes` 会要求确认。

commit 签名用的密钥加 `--type signing` 单独上传，不能拿来认证：

```bash
gh ssh-key add ~/.ssh/id_ed25519.pub --title "Signing key" --type signing
```
