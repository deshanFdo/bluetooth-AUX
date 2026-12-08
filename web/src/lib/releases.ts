export type DownloadRouteKey = "windows" | "deb" | "linux-tar";

export interface ReleaseAsset {
  key: DownloadRouteKey;
  filename: string;
  destination: string;
}

const RELEASE_BASE =
  "https://github.com/deshanFdo/bluetooth-AUX/releases/download/v1.5.5";

export const RELEASE_ASSETS: Record<DownloadRouteKey, ReleaseAsset> = {
  windows: {
    key: "windows",
    filename: "WaveDock-1.5.5.exe",
    destination: `${RELEASE_BASE}/WaveDock-1.5.5.exe`,
  },
  deb: {
    key: "deb",
    filename: "wavedock_1.5.5_amd64.deb",
    destination: `${RELEASE_BASE}/wavedock_1.5.5_amd64.deb`,
  },
  "linux-tar": {
    key: "linux-tar",
    filename: "WaveDock-linux-x64.tar.gz",
    destination: `${RELEASE_BASE}/WaveDock-linux-x64.tar.gz`,
  },
};
