# Performance Verification Report (Stage 9)

Measured from `pnpm --filter @shramsetu/web run build` (Next.js 14.2.35 production build):

- **Shared First Load JS Bundle:** `87.3 kB` across all 37 compiled routes.
- **Route First Load JS Range:** `87.4 kB` (`/_not-found`) to `113 kB` (`/worker/dashboard`, `/customer/dashboard`).
- **Low Data Mode:** Implemented user-selectable Low Data Mode in [PwaProvider.tsx](file:///c:/Users/sdram/OneDrive/Desktop/Kaam_Setu/apps/web/src/components/pwa/PwaProvider.tsx), honoring browser `navigator.connection.saveData` defaults.
- **Core Web Vitals Notice:** Live field RUM telemetry and Lighthouse lab scores were not executed/measured in this checkpoint; no LCP/INP/CLS scores are fabricated here.
