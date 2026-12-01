# WaveDock — Private Desktop Audio Suite

**WaveDock** is a standalone native `.NET 8` desktop utility featuring a top-edge **Dynamic Island** for instant AUX / Bluetooth / Speaker & Mic switching, **Per-App Split Audio** (music on AUX while calls stay on Bluetooth), **Multi-Output Sync Mirroring** (`0–350 ms` FIFO compensator), **Spotify & YouTube Music** quick switcher with hidden tray support, and **connected-only Bluetooth headset battery rings**.

---

## Project Structure

| Path | Purpose |
| --- | --- |
| [`src/AudioSwitch/`](src/AudioSwitch) | Windows 10/11 WPF `.NET 8` standalone desktop app (MSIX Store-aware) |
| [`packaging/msstore/`](packaging/msstore) | Microsoft Store MSIX packaging scripts, manifest template, and generated PNG assets |
| [`STORE_SUBMISSION.md`](STORE_SUBMISSION.md) | Step-by-step Microsoft Partner Center guide to publish **WaveDock** paid (`$2.99`) |

---

## Build for Microsoft Store (MSIX)

1. Reserve **WaveDock** in Microsoft Partner Center and copy `Package/Identity/Name` and `Publisher` into [`packaging/msstore/store-identity.json`](packaging/msstore/store-identity.json).
2. Run:

```powershell
.\packaging\msstore\build_msix.ps1
```

Outputs `dist-msstore\WaveDock_1.3.1.0_x64.msix` ready for Partner Center upload.

For local test sideloading before uploading, run:

```powershell
.\packaging\msstore\build_msix.ps1 -SelfSign
```

## Build Standalone Windows Executable

```powershell
dotnet publish src/AudioSwitch/AudioSwitch.csproj -c Release -r win-x64 -o dist
.\dist\WaveDock-1.3.1.exe --diag
```
