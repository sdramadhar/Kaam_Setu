# Kaam Setu (काम सेतु) — Mobile Application & Native Roadmap Strategy

**Current Architecture:** Mobile-First Progressive Web App (PWA) built with Next.js 14 and Tailwind CSS.  

---

## 1. Current PWA vs. Native Mobile Evaluation

| Capability | PWA (Current WebAPK) | Future Native App (React Native / Expo) |
| :--- | :--- | :--- |
| **Installability** | "Add to Home Screen" prompt (< 2 MB) | Google Play Store / Apple App Store download |
| **Active Commute GPS** | Reliable while screen is awake or PWA in foreground | True OS background geofencing & wake locks |
| **Push Notifications** | Web Push API (Android Chrome, iOS Safari 16.4+) | Native Firebase Cloud Messaging (FCM) & APNs |
| **Device Storage** | IndexedDB bounded queue (up to 500 coordinates) | SQLite / MMKV local encrypted database |
| **Initial Deployment** | Immediate zero-approval deployment | 3–7 day App Store review cycles |

**Decision:** The PWA architecture is optimal and sufficient for the initial Single-City Commercial Launch and pilot cohorts. A React Native / Expo wrapper sharing `@shramsetu/shared-types` will be introduced during Multi-City Expansion.
