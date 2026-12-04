# Kaam Setu PWA Installation Guide

Kaam Setu is distributed as an installable Progressive Web App (PWA) configured via [manifest.json](file:///c:/Users/sdram/OneDrive/Desktop/Kaam_Setu/apps/web/public/manifest.json) and [sw.js](file:///c:/Users/sdram/OneDrive/Desktop/Kaam_Setu/apps/web/public/sw.js). It is not currently published on Google Play Store or Apple App Store.

## Platform Installation Paths

- **Android (Google Chrome / Edge):** Open `/install` or tap the dismissible install banner when browser installation eligibility fires (`beforeinstallprompt`), or open the Chrome menu and select **Install app**.
- **Desktop (Chrome / Edge):** Click the address-bar install icon or visit `/install`.
- **iOS (Safari):** `beforeinstallprompt` is unsupported on iOS Safari; use Safari's **Share** button followed by **Add to Home Screen**. Verified only via platform guidance (no physical iOS Safari test was run in this environment).

## Update Behavior

New service worker versions wait until the user clicks **Update Safely** in [PwaProvider.tsx](file:///c:/Users/sdram/OneDrive/Desktop/Kaam_Setu/apps/web/src/components/pwa/PwaProvider.tsx), avoiding mid-form or mid-checkout reloads.
