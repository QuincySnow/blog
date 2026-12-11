---
title: "Wuthering Waves 2K stutter: five in-game settings, no file edits"
description: "Average FPS looks fine but the game hitches when you run, turn the camera or fight? Turn off V-Sync and frame generation, cap the frame rate at 120, and drop textures and view distance one notch — all inside the game's graphics menu."
pubDatetime: 2026-12-11T00:00:00Z
modDatetime: 2026-12-11T00:00:00Z
draft: false
tags:
  - Wuthering Waves
  - Game Optimization
  - 1% Low
  - AMD
  - RX 6650 XT
  - Tutorial
lang: en
---

Short version: no file edits, no third-party tools. Launch the game → Settings → Graphics, and change these five items.

If your frame counter looks healthy but traversal, camera turns and combat hitch at random, the GPU is usually not the problem — several settings are fighting each other. Each step below says what to change and why.

---

## The five settings

Keep the order. Skip step 1 and the frame rate options stay greyed out.

| Step | Setting | Change to | Why, in one line |
| --- | --- | --- | --- |
| 1 | Frame generation (interpolation) | **Off** | While it is on, the frame rate option is locked |
| 2 | Frame rate cap | **120** | 60 fps on a 165 Hz panel never lines up, so it judders by design |
| 3 | V-Sync | **Off** | One late frame gets halved to 30, doubling the perceived stutter |
| 4 | FSR upscaling | **On, Quality** | Less GPU and VRAM load; an 8 GB card needs it at 2K |
| 5 | Texture quality / view distance / NPC density / vegetation | **One notch down each** | Headroom on VRAM and CPU is what 1% lows are made of |

Changes apply on the next launch; no restart of the game and no extra software.

> If your card cannot hold 120, set step 2 to **60**. The point is not the higher number — it is turning V-Sync off and pinning the frame rate where the GPU can stay.

---

## Why each one matters

**1. V-Sync makes the GPU wait for the display, and the wait is uneven**

60 fps on a 165 Hz panel is two people walking out of step: the screen refreshes every 6.06 ms, the game delivers a frame every 16.7 ms. Worse, when a frame is a little late, V-Sync defers it a whole refresh cycle, so 60 fps drops to an effective 30. Turn it off and a late frame is just late — it does not become a visible freeze.

**2. Frame generation looks good on the counter and feels worse in hand**

It inserts a computed frame between two real ones. The displayed number doubles, the real frame delivery does not, and camera movement feels mushier. It also blocks the frame rate option, and on an 8 GB card it costs extra VRAM for no gain.

**3. Max textures do not fit in an 8 GB warehouse**

Think of VRAM as a warehouse with 8 GB of shelf space. At max textures the stock does not fit, so the game evicts old data and streams new data in — that eviction is the hitch you see, with textures going blurry then sharp. One notch down to High is nearly indistinguishable and leaves the shelves with room.

**4. View distance, NPCs and vegetation are CPU work**

These are not the GPU drawing slowly; they are the CPU computing too much. Max view distance and max NPC density produce periodic hitches in cities and open world. Dropping each one notch is the cheapest 1% low gain available.

**5. FSR renders below native and scales up**

A 2K panel rendered at roughly 1080p and upscaled gives the GPU a much lighter load and steadier frame times. In motion the image difference is hard to spot.

---

## Before and after

| Item | Before | After |
| --- | --- | --- |
| V-Sync | On | **Off** |
| Frame rate cap | 60 | **120** |
| Frame generation | On | **Off** |
| FSR upscaling | — | **On, Quality** |
| Texture quality | Max | **High** |
| View distance | Max | **One notch down** |
| NPC density | High | **Medium** |

With these, the original stutter is gone. No BIOS changes, no third-party tools.

---

## If it still is not smooth

These are optional, only worth checking after the five steps above:

- **Frame times still spiky**: install RTSS, cap the game at 120 (or 118), enable `front edge sync` in its setup, and pair it with FreeSync.
- **Cities and crowded areas always hitch**: drop NPC density one more notch, or pin the game process to a single CCD's cores (useful on dual-CCD CPUs like the 5900X).
- **Background apps competing**: quit OneDrive, cloud drives, Telegram and browser hardware acceleration before playing.
- **Power plan**: switch to High performance and raise the minimum processor state above 50% so clock ramping is not lagging behind.
- **Memory**: with DDR4 at 4000 the 5900X may run a 1:2 divider with higher latency. For more 1% low headroom, try 3600 or 3800 at 1:1.

---

## Appendix: why people tell you to edit LocalStorage.db

Because Wuthering Waves' `GameUserSettings.ini` is not the live config — the game overwrites it on exit, so edits appear to do nothing. The settings that actually apply live in:

```text
Wuthering Waves Game\Client\Saved\LocalStorage\LocalStorage.db
```

Normal players **do not need to touch it**; the in-game menu writes to it correctly. It is only useful in two cases:

1. Confirming a change actually took effect (for example, that the cap really is 120);
2. A setting that is missing from the menu or locked.

Read-only inspection (do not write while the game is running):

```python
import sqlite3, shutil

src = r"E:\Wuthering Waves\Wuthering Waves Game\Client\Saved\LocalStorage\LocalStorage.db"
dst = r"C:\Temp\ls_copy.db"
shutil.copy2(src, dst)

con = sqlite3.connect(dst)
for k, v in con.execute("SELECT key, value FROM LocalStorage"):
    if k in ("PcVsync", "CustomFrameRate", "Fsr3Fg",
             "NpcDensity", "RenderDistanceSliderLevel"):
        print(k, "=", v)
```

This is how the settings were verified: `PcVsync` went from 1 to 0, `CustomFrameRate` from 60 to 120, and frame generation from 1 to 0, matching what the menu showed.

---

## Two things that undo the fix

1. **Do not click "Recommended settings"**: it re-enables frame generation and locks the cap back to 60.
2. **Recheck the frame rate cap after any graphics change**: touching any graphics option resets the cap to 60.

---

## Bad optimization or bad settings?

Both. The main cause of the stutter here was the combination — V-Sync + 60 fps + frame generation + 165 Hz produces this in any game. But it is also true that Wuthering Waves' 1% lows are CPU-heavy, max textures at 2K are unfriendly to 8 GB cards, and shaders recompile after updates.

**Optimization sets the ceiling; settings decide whether you reach it.** Once the settings are sorted, the occasional dropped frame that remains is the part that genuinely belongs to the optimization.

---

[中文版](/blog/posts/zh/2026-12-11-wuthering-waves-stutter-1percent-low)
