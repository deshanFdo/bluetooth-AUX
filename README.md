# WaveDock — Dynamic Island Audio & Media Control for Windows & Linux

**Live Website & Download:** https://audio-switch.vercel.app  
**Windows Download (`v1.3.2`, 74.5 MB, Self-Contained):** https://audio-switch.vercel.app/download  
**Ubuntu / Debian `.deb` (`v1.3.2`, 36.3 MB, Self-Contained):** https://audio-switch.vercel.app/download-deb  
**Linux Generic `.tar.gz` (`v1.3.2`, 36.3 MB):** https://audio-switch.vercel.app/download-linux

WaveDock is a free desktop utility for **Windows 10/11** and **Ubuntu / Debian Linux (PipeWire & PulseAudio)** that eliminates having to manually unplug your 3.5mm AUX cable just to listen through an already-connected Bluetooth headset. It reveals an iOS-inspired **Dynamic Island** at the top center of your active monitor.

---

## Features

- **3-Stage Spring-Animated Dynamic Island**
  - **Rest (`~0%` CPU):** Near-invisible top-edge glow bar (`120×14 px` hit target) that stops background timers on Windows.
  - **Hover (`282×40 px` rounded capsule):** Live route indicator, equalizer bars, mini battery rings, or active track progress.
  - **Click / Slide (`348 px` compact deck):** Click and drag horizontally anywhere inside the pill or deck to slide smoothly between **Audio**, **Media (Spotify / YT Music)**, and **Battery & System**.
- **Instant Output & Microphone Routing**
  - Sub-millisecond playback and capture switching between **3.5mm AUX Wired Headphones**, **Bluetooth Headsets**, and **Laptop Speakers** (`IPolicyConfig` Core Audio COM on Windows; PipeWire/PulseAudio `pactl` on Linux) — zero kernel drivers.
  - Optional auto-mute for inactive devices and per-device volume/gain sliders.
- **Per-App Split Audio (`Apps` tab)** — Play songs through wired AUX while Discord uses your Bluetooth headset and microphone simultaneously (`AudioPolicyConfig` on Windows; `sink-inputs` / `source-outputs` routing on Linux).
- **Multi-Output Mirroring with Sync Delay (`0–350 ms`)**
  - Play audio simultaneously on wired AUX headphones/speakers and Bluetooth headsets via user-mode WASAPI loopback + FIFO delay (`170 ms` default) on Windows or `module-loopback` (`latency_msec`) on Linux.
- **Spotify & YouTube Music Switcher, Synced Lyrics, Auto-Resume & One-Click Updates**
  - Switch cleanly between **Spotify** and **YouTube Music** with 1 tap (enforces single active player so both never play together, resumes recent YouTube Music playback from browser history, hides windows off your Windows taskbar into **Hidden Icons `^`**, and uses `MPRIS2` on Linux).
  - Toggle **Lyrics** right inside the Media card for time-synced scrolling lyrics via LRCLIB, watch the resting top-edge line shimmer in your song's album-art dominant color, and update Windows builds in one click via SHA-256 verified GitHub Releases.
- **Clean Zero-Leftover Uninstaller**
  - Uninstall cleanly anytime via Windows **Installed Apps**, `sudo apt purge wavedock`, or `--uninstall`.
- **Connected-Only Bluetooth Battery Rings & Telemetry**
  - Shows circular gauges exclusively for actively connected Bluetooth headsets (`DEVPKEY_Device_IsConnected` + ContainerId matching on Windows; `org.bluez.Battery1` + UPower on Linux) alongside laptop battery, RAM, CPU, and clock.
- **Persistent Top-Edge Capsule (`~0%` Idle CPU)**
  - Windows: event-driven `HWND_TOPMOST` recovery (`SetWinEventHook`), `Win+D` minimize guard, display/DPI recentering. Linux: X11 dockable overlay + GNOME Wayland capsule and tray icon.

---

## Architecture

| Path | Responsibility |
| --- | --- |
| [`src/AudioSwitch/`](src/AudioSwitch) | Windows WPF `.NET 8` desktop app (Core Audio COM, WASAPI loopback mirror, SMTC, PnP Bluetooth battery, Setup Wizard) |
| [`src/AudioSwitch.Linux/`](src/AudioSwitch.Linux) | Linux `.NET 8` + Avalonia UI desktop app (PipeWire/PulseAudio `pactl`, `MPRIS2` via `gdbus`, `BlueZ Battery1`/UPower, tray host) |
| [`packaging/linux/`](packaging/linux) | `install.sh`, `uninstall.sh`, and `build_packages.py` generating `.deb` and `.tar.gz` archives |
| [`packaging/msstore/`](packaging/msstore) | Optional Microsoft Store MSIX packaging scripts and generated assets |
| [`web/`](web) | Next.js 15 landing page + interactive Dynamic Island browser simulator deployed on Vercel |

---

## Build from Source

### Windows (`x64`)

```powershell
dotnet publish src/AudioSwitch/AudioSwitch.csproj -c Release -r win-x64 -o dist
.\dist\WaveDock-1.3.2.exe --diag
```

### Ubuntu / Debian Linux (`linux-x64`)

```bash
dotnet publish src/AudioSwitch.Linux/AudioSwitch.Linux.csproj -c Release -r linux-x64 -o dist-linux
python3 packaging/linux/build_packages.py

# Install .deb or standalone tarball:
sudo apt install ./dist-linux/wavedock_1.3.2_amd64.deb
```

### Artifact SHA-256 Checksums (`v1.3.2`)

```text
3D4E037FB559044106343F35CFF53CF58CCFAC02091BE387FA47A84ED15FF49A  WaveDock-1.3.2.exe (Windows v1.3.2)
494D45988715C652F494DB4D2AC2DB96BB23353CD80BC4B53B818F0570D436FA  wavedock_1.3.2_amd64.deb (Linux v1.3.2)
5BD257003072258FE2155F38596B20831C596D8D1002612C7AC483CD4C010577  WaveDock-linux-x64.tar.gz (Linux v1.3.2)
```
