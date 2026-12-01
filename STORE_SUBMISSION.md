# Microsoft Store Submission Guide — WaveDock ($2.99 Standalone MSIX)

This guide covers submitting **WaveDock** as a paid standalone Windows 10/11 desktop app (`x64`) on the **Microsoft Store**.

---

## 1. Account & App Reservation ($0 Fee)
1. Go to [Microsoft Partner Center](https://partner.microsoft.com/dashboard) and sign in with your Microsoft Account.
2. Enroll as an **Individual Developer** (`$0` registration fee; requires government ID + selfie verification).
3. Under **Apps and games → New product → MSIX or PWA app**, reserve the app name **`WaveDock`**.

---

## 2. Copy Your Real Store Identity
In Partner Center, open **Product management → Product Identity** and copy:
- **`Package/Identity/Name`** (e.g., `12345YourPublisher.WaveDock`)
- **`Package/Identity/Publisher`** (e.g., `CN=XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX`)
- **`PublisherDisplayName`**

Paste them into [`packaging/msstore/store-identity.json`](packaging/msstore/store-identity.json):

```json
{
  "PackageName": "12345YourPublisher.WaveDock",
  "Publisher": "CN=XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX",
  "PublisherDisplayName": "Deshan Fernando",
  "DisplayName": "WaveDock",
  "Description": "Top-edge Dynamic Island audio switcher, AUX + Bluetooth sync mirror, per-app split audio router, Spotify & YouTube Music controller, and connected headset battery monitor.",
  "Version": "1.3.0.0"
}
```

---

## 3. Build the Store Upload Package (`.msix`)
Run from the repo root in PowerShell:

```powershell
.\packaging\msstore\build_msix.ps1
```

This script:
1. Generates crisp PNG tiles in `packaging/msstore/Assets/`.
2. Publishes self-contained `win-x64` (`-p:PublishSingleFile=false` for fast MSIX cold starts & delta Store updates).
3. Packs **`dist-msstore\WaveDock_1.3.0.0_x64.msix`**.

> Note: **Do NOT buy an EV code-signing certificate** for Microsoft Store submission. Microsoft signs the `.msix` automatically with its trusted Store certificate during certification. Use `-SelfSign` only when testing locally (`WaveDock_TestCert.cer` installed into *Local Machine → Trusted Root Certification Authorities*).

---

## 4. Pricing, Age Rating & Store Listing
- **Pricing & Availability:** Set base price to **\$2.99** (or \$1.99 launch promo). Microsoft collects payment and takes a **15% Store fee** (`~$2.54` net per sale before regional taxes).
- **Store Listing Icons:** Upload `packaging\msstore\Assets\StoreListingIcon_300x300.png` (`300×300`) plus desktop screenshots showing:
  1. Compact top-edge pill hover & resting bar
  2. Expanded Audio (`Outputs | Microphones | Apps` Dual Split: Music→AUX + Discord→Bluetooth)
  3. Media switcher (`Spotify | YouTube Music`)
  4. Connected Bluetooth headset battery rings
- **Age Rating:** Utilities / Productivity (`Everyone / 3+`).
- **Privacy Policy URL:** Even though WaveDock runs **100% offline with zero telemetry**, Store forms sometimes request a brief privacy statement or contact email (use a simple single-page GitHub Gist or Notion/Google Docs link stating WaveDock collects zero data and operates strictly offline).

---

## 5. Required Note for Store Certification (`runFullTrust`)
In the **Submission → Notes for certification** box, include this explanation so reviewers approve `runFullTrust` quickly:

> WaveDock is a Windows Desktop audio routing & system tray utility (like EarTrumpet). It requires `runFullTrust` to:
> 1. Switch default playback/capture endpoints and apply per-app audio routing via native Windows Core Audio COM (`IMMDeviceEnumerator`, `IPolicyConfig`, `AudioPolicyConfig`).
> 2. Mirror audio across wired AUX and Bluetooth headsets in memory via user-mode WASAPI loopback with sync delay.
> 3. Read connected Bluetooth headset battery levels via Windows PnP device properties (`SetupAPI` / `DEVPKEY_Device_IsConnected`) and monitor SMTC playback status.
> 4. Keep its top-center floating capsule visible (`HWND_TOPMOST`) and optionally tuck user-launched music player windows off the taskbar (`ITaskbarList`).
> All audio routing and settings remain 100% offline on the user's PC with zero telemetry.
