# Kaam Setu (काम सेतु) — Mobile Device Compatibility Matrix

**Evaluation Scope:** Entry-level Android (2 GB RAM), Mid-range Android (4–6 GB RAM), Premium Android, Apple iPhone (iOS Safari), Tablets, and Desktop Browsers.

---

## 1. Physical Device & Browser Compatibility Matrix

| Device Tier | Example Hardware | Screen Size & Resolution | OS & Browser | Memory / RAM | GPS Behavior | Audio / Mic | PWA Support | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **Entry-Level Android** | Redmi 9A / Realme C11 / JioPhone Next | 6.5" (720x1600 px) | Android 10/11 Go, Chrome Mobile | 2 GB RAM | Requires explicit high-accuracy setting | Standard WebAudio | Full PWA WebAPK | **Target Pilot Benchmark** |
| **Mid-Range Android** | Samsung Galaxy M34 / Redmi Note 12 | 6.6" (1080x2400 px) | Android 13/14, Chrome Mobile | 6 GB RAM | Fast lock (<5s), 10m accuracy | High fidelity, noise cancel | Full PWA WebAPK | **Recommended Field Device** |
| **Premium Android** | Google Pixel 7 / OnePlus 11 | 6.7" (1440x3120 px) | Android 14, Chrome Mobile | 8–12 GB RAM | Dual-frequency GNSS (L1+L5), <3m | Multi-mic beamforming | Full PWA WebAPK | **Verified Reference** |
| **Apple iPhone** | iPhone 12 / 13 / 14 / SE | 4.7"–6.1" (Retina) | iOS 16–18, Safari Mobile | 4–6 GB RAM | iOS Location Services, prompt on visit | WebKit Speech API | "Add to Home Screen" | **Verified Reference** |
| **Android Tablet** | Lenovo Tab M10 / Samsung Tab A8 | 10.1" (1920x1200 px) | Android 12, Chrome Mobile | 3–4 GB RAM | Wi-Fi / Cell Assisted GPS | Speaker/Mic array | PWA Tablet UI | **Verified Contractor View** |
| **Desktop Workstation**| Laptop / PC | 13"–27" (1920x1080 px) | Windows/Mac/Linux, Chrome/Edge/Firefox | 8–32 GB RAM | IP-based or manual locality picker | USB/Built-in headset | Browser Web App | **Verified Admin View** |

---

## 2. Low-End Hardware Constraints & Mitigations

1. **Memory Budget (< 150 MB Active Heap):**
   - Next.js code splitting ensures bundle sizes stay small (`49.7 kB` route JS).
   - Maps use lightweight SVG/Canvas tile rendering rather than heavy WebGL shader pipelines on low-end devices.
2. **Slow Network (2G / 3G / Patchy 4G Commutes):**
   - Service worker caches core UI shells and multilingual locale dictionaries offline.
   - GPS breadcrumbs are buffered in local IndexedDB / localStorage when offline and synced in batches.
3. **Battery Preservation:**
   - Geolocation watch frequency adapts based on movement state: stationary workers poll every 60s; moving workers poll every 15s.
