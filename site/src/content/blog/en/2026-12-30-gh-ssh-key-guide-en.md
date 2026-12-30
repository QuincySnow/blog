---
title: "Set Up GitHub SSH with One gh Command"
description: "gh auth login --git-protocol ssh generates a key, uploads it, and sets the git protocol. Already logged in? Use gh ssh-key add."
pubDatetime: 2026-12-30T17:00:00+08:00
draft: false
tags:
  - GitHub
  - SSH
  - Git
  - CLI
lang: en
---

On a machine without an SSH key, run one command:

```bash
gh auth login --git-protocol ssh
```

Accept the defaults: Yes to generate a new key, leave the passphrase empty, keep the title `GitHub CLI`, then finish login in the browser.

`gh` does three things: creates an ed25519 key in `~/.ssh/`, uploads the public key, and sets the git protocol to SSH.

Verify:

```bash
ssh -T git@github.com
```

Type `yes` to trust the host fingerprint on first connect. On success it prints:

```text
Hi <username>! You've successfully authenticated, but GitHub does not provide shell access.
```

## Already logged in to gh

Check that your scopes include `admin:public_key`, and add it if not:

```bash
gh auth status
gh auth refresh -s admin:public_key
```

Generate and upload the public key:

```bash
ssh-keygen -t ed25519 -C "your GitHub email"
gh ssh-key add ~/.ssh/id_ed25519.pub --title "Windows desktop"
```

Press Enter to accept the default path for `ssh-keygen`. `--title` is the device name shown on the website.

## Manage existing keys

```bash
gh ssh-key list
gh ssh-key delete <ID> --yes
```

`<ID>` is the number in front of each entry. Without `--yes`, the command asks for confirmation.

Commit signing keys go up separately with `--type signing` and cannot be used for authentication:

```bash
gh ssh-key add ~/.ssh/id_ed25519.pub --title "Signing key" --type signing
```
