# Kaam Setu (काम सेतु) — Android Physical Device Testing Guide

**Prerequisite:** Windows Host PC and Android mobile phone connected to the **same Wi-Fi network** or a mobile phone Wi-Fi hotspot.

---

## 1. Finding Local IP & Preparing Server

1. Open PowerShell and find your local IPv4 address:
   ```powershell
   ipconfig | findstr /i "IPv4"
   # Example: 192.168.1.15
   ```
2. Start the development server bound to all network interfaces:
   ```powershell
   pnpm --filter @shramsetu/web dev -- -H 0.0.0.0 -p 3000
   ```
3. Open Chrome on your Android phone and navigate to:
   ```
   http://192.168.1.15:3000
   ```

---

## 2. PWA Installation on Android

1. Tap the three dots menu (⋮) in Chrome Mobile.
2. Tap **"Install app"** or **"Add to Home screen"**.
3. Launch Kaam Setu from the app drawer; verify that it opens in standalone fullscreen mode without the browser URL bar.
4. Test offline capability by toggling Airplane Mode on the phone; verify that previously loaded trade taxonomies and profile screens render smoothly from the service worker cache.
