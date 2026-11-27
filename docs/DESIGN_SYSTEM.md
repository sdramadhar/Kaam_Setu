# Kaam Setu — Design System & Component Architecture

## 1. Overview
The Kaam Setu Design System provides an accessible, mobile-first, high-contrast user interface tailored for India's multilingual workforce and enterprise contractors.

## 2. Design Tokens
Configured in `apps/web/tailwind.config.ts`:
- `colors.brand.primary`: `#103F32`
- `colors.brand.secondary`: `#16936A`
- `colors.brand.accent`: `#F59E0B`
- `colors.brand.emergency`: `#DC2626`
- `colors.brand.dark`: `#0A261F`
- `colors.brand.surface`: `#FFFFFF`
- `colors.brand.muted`: `#F8FAFC`
- `colors.brand.borderSubtle`: `#E2E8F0`

## 3. Interaction Patterns
1. **Worker Mobile Shell:**
   - Persistent bottom navigation bar (`launch_pilot`, `marketplace`, `copilot`, `attendance`, `finos`).
   - Center prominent microphone button for 1-tap voice guidance in Kannada, Hindi, and English.
   - Large touch targets (minimum 44px) and high-contrast text for outdoor daylight visibility.
2. **Employer Workspace:**
   - Comprehensive multi-worksite controls, live worker arrival telemetry cards, and dynamic QR attendance generator.
   - 1.5x overtime timesheet review with clear audit logs.
3. **Safety & SOS Desk:**
   - Dedicated Shield desk with immediate 112 emergency fallback and time-limited cryptographic tracking link.
