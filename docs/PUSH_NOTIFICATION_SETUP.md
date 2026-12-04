# Web Push & Notification Setup Guide (Stage 9)

## Current Status

- **In-App Notifications:** Operational (`GET /api/v1/notifications`, `PATCH /api/v1/notifications/:id/read`, `PATCH /api/v1/notifications/read-all`) across Worker, Customer, and Admin portals.
- **Service Worker Push Handler:** Implemented in [sw.js](file:///c:/Users/sdram/OneDrive/Desktop/Kaam_Setu/apps/web/public/sw.js) (`push` & `notificationclick` listeners).
- **External Push / SMS / Email Delivery:** **External Provider Dependent**.
  - Browser Web Push VAPID delivery requires generating and setting `NEXT_PUBLIC_VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` in environment configuration.
  - Physical mobile SMS delivery remains **pending** live `SMS_PROVIDER=MSG91` (`MSG91_AUTH_KEY`, `MSG91_TEMPLATE_ID`) or `TWILIO` credentials. Local console sandbox fallback remains active in development.
