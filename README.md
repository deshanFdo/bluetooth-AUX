# WaveDock — Dynamic Island Audio & Media Control for Windows & Linux

[![CI](https://github.com/deshanFdo/bluetooth-AUX/actions/workflows/ci.yml/badge.svg)](https://github.com/deshanFdo/bluetooth-AUX/actions/workflows/ci.yml)

> **Still unplugging your 3.5mm AUX cable just to hear an already-connected Bluetooth headset?**  
> Don't. WaveDock docks an iOS-inspired Dynamic Island at the top edge of your screen so you can switch AUX, Bluetooth headsets, speakers, and microphones in a single click — without touching a cable.

- **Live Website & Download:** https://audio-switch.vercel.app
- **Windows Download (`v1.5.3`, 74.5 MB, Self-Contained):** https://audio-switch.vercel.app/download
- **Ubuntu / Debian `.deb` (`v1.5.3`, 36.3 MB, Self-Contained):** https://audio-switch.vercel.app/download-deb
- **Linux Generic `.tar.gz` (`v1.5.3`, 36.3 MB):** https://audio-switch.vercel.app/download-linux
- **Architecture Deep Dive:** [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

---

## Features

- **3-Stage Tactile Top-Edge Dock + Audio-Reactive Resting Bar**
  - **Rest (`~0%` idle CPU when paused):** Top-edge bar adopts your active song's album-art dominant color and expands outward from center toward both sides in sync with live audio peaks (`IAudioMeterInformation`), parking at `~0%` CPU the instant playback pauses.
  - **Hover (`308×36 px` matte telemetry bar):** Clean `#0D0D0E` hardware strip showing active route glyph, single vermilion `#FF4D29` status indicator, monochrome EQ bars, mini battery gauges, or active track progress.
  - **Click / Slide (`348 px` machined rack dock):** Unified `1px` rack-divided layout (no glassy gradients or nested floating boxes) to switch cleanly between **Audio** (`Outputs`, `Microphones`, `Apps`), **Media (Spotify / YT Music)**, and **Power & System**.
- **Customizable Surface Themes & Signal Accents (`Customize ⚙`)** — Switch live between **Matte Obsidian**, **Pure OLED**, **Warm Braun (Light)**, and **Graphite Studio** finishes with **Vermilion**, **Phosphor Green**, **Amber**, **Cobalt**, or **Monochrome** accents across the dock, setup UI, and tray menu.
- **Zero-Unplug Output & Microphone Switching**
  - Sub-millisecond playback and capture switching between **3.5mm AUX Wired Headphones**, **Bluetooth Headsets**, and **Laptop Speakers** (`IPolicyConfig` Core Audio COM on Windows; PipeWire/PulseAudio `pactl` on Linux) with optional idle-device auto-mute and per-device gain sliders.
- **Per-App Split Audio (`Apps` tab)** — Play songs through wired AUX while Discord calls stay on your Bluetooth headset and microphone simultaneously (`AudioPolicyConfig` across child PIDs on Windows; `sink-inputs` / `source-outputs` routing on Linux).
- **Multi-Output Mirroring with Sync Delay (`0–350 ms`)** — Mirror primary playback simultaneously to AUX and Bluetooth via user-mode WASAPI loopback FIFO or PipeWire `module-loopback` (`170 ms` default delay compensation).
- **Single-Player Media Switcher, Synced Lyrics & Hidden Tray**
  - Switch cleanly between **Spotify** and **YouTube Music** with strict single-player exclusivity (never plays both together), Chromium watch-history auto-resume, auto-launch on Play, Windows **Hidden Icons `^`** / Linux `MPRIS2`, and **inline synced lyrics** (`Lyrics` button via LRCLIB).
- **One-Click Self-Updater & Zero-Leftover Uninstall**
  - Checks GitHub Releases automatically (every 6h) or manually from **Customize (`⚙`) → Check**, verifies `SHA-256` before updating in-place, and uninstalls cleanly anytime via Windows **Installed Apps**, `sudo apt purge wavedock`, or `--uninstall`.
- **Connected-Only Bluetooth Battery Rings & System Stats**
  - Shows circular gauges strictly for actively connected Bluetooth headsets (`DEVPKEY_Device_IsConnected` + ContainerId matching on Windows; `org.bluez.Battery1` + UPower on Linux) alongside laptop battery, RAM, CPU, and clock.

---

## Project Layout

| Path | Responsibility |
| --- | --- |
| [`src/AudioSwitch/`](src/AudioSwitch) | Windows WPF `.NET 8` desktop app (Core Audio COM, WASAPI loopback, SMTC + LRCLIB lyrics, PnP Bluetooth battery, updater & Setup UI) |
| [`src/AudioSwitch.Linux/`](src/AudioSwitch.Linux) | Linux `.NET 8` + Avalonia UI desktop app (PipeWire/PulseAudio `pactl`, `MPRIS2` via `gdbus`, `BlueZ Battery1`/UPower, tray host) |
| [`tests/WaveDock.Tests/`](tests/WaveDock.Tests) | xUnit test suite covering LRC parsing/sync, SHA-256 update verification, HSV color extraction, and URL sanitization |
| [`packaging/linux/`](packaging/linux) | `install.sh`, `uninstall.sh`, and `build_packages.py` generating `.deb` and `.tar.gz` archives |
| [`web/`](web) | Next.js 15 editorial site + interactive Dynamic Island simulator deployed on Vercel |

---

## Build & Test from Source

### Run Unit Tests (`WaveDock.Tests`)

```powershell
dotnet test WaveDock.sln -c Release
```

### Windows (`x64`)

```powershell
dotnet publish src/AudioSwitch/AudioSwitch.csproj -c Release -r win-x64 -o dist
.\dist\WaveDock-1.5.3.exe --diag
```

### Ubuntu / Debian Linux (`linux-x64`)

```bash
dotnet publish src/AudioSwitch.Linux/AudioSwitch.Linux.csproj -c Release -r linux-x64 -o dist-linux
python3 packaging/linux/build_packages.py

# Install .deb or standalone tarball:
sudo apt install ./dist-linux/wavedock_1.5.3_amd64.deb
```

### Artifact SHA-256 Checksums (`v1.5.3`)

```text
2FEB682E8081AB4B3BB78B1ED4E1A57934772236783DFA12BBA82EBE0C92425A  WaveDock-1.5.3.exe (Windows v1.5.3)
BEE3CF04D9D3E2CBFDF4113B7ACBB9D7DC2F7EA7D75D5EBE161D9CAE714E87BF  wavedock_1.5.3_amd64.deb (Linux v1.5.3)
0B312E52F83885E78AF93D22E5D5F53B7029D9D826DE557626C93875CB9C6473  WaveDock-linux-x64.tar.gz (Linux v1.5.3)
```
