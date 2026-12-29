---
title: "Change the NetworkManager connectivity check URL on Linux"
description: "Change the NetworkManager connectivity check URL on Linux"
pubDatetime: 2026-08-31T00:00:00Z
modDatetime: 2026-08-31T00:00:00Z
draft: false
tags:
  - Linux
  - Fedora
lang: en
---

# NetworkManager connectivity check endpoints accessible from overseas and configuration guide

By changing the NetworkManager configuration, you can replace the default overseas check endpoints with services operated by overseas organizations that remain reachable from mainland China. This fully resolves the false question mark (?) shown on the network icon.

Recommended overseas check endpoints

1. Cloudflare

URL: `http://cp.cloudflare.com/generate_204`

Expected response: `None (returns 204 No Content)`

2. Apple

URL: `http://captive.apple.com/hotspot-detect.html`

Expected response: `Success`

3. Microsoft

URL: `http://www.msftconnecttest.com/connecttest.txt`

Expected response: `Microsoft Connect Test`

4. Mozilla Firefox (success.txt)

URL: `http://detectportal.firefox.com/success.txt`

Expected response: success

## Usage and configuration

1. Create or edit the NetworkManager connectivity configuration file:

```bash
sudo nano /etc/NetworkManager/conf.d/20-connectivity.conf
```

2. Fill in the configuration for the provider you want:

Cloudflare

```bash
[connectivity]
uri=http://cp.cloudflare.com/generate_204
response=
```

Microsoft

```bash
[connectivity]
uri=http://www.msftconnecttest.com/connecttest.txt
response=Microsoft Connect Test
```

Apple

```bash
[connectivity]
uri=http://captive.apple.com/hotspot-detect.html
response=Success
```

Mozilla Firefox (success.txt)

```bash
[connectivity]
uri=http://detectportal.firefox.com/success.txt
response=success
```

**(Note: If you choose Apple or Microsoft, you must update both the `uri` and `response` fields. For example, Apple requires `response=Success`.)**

3. Save and exit the editor, then restart NetworkManager to apply the configuration immediately:

```bash
sudo systemctl restart NetworkManager
```

4. Verify the connectivity status:

Run the following command in a terminal for an immediate check:

```bash
nmcli networking connectivity check
```
