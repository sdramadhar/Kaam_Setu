# Kaam Setu — Phase 16: Product Experience Audit & Baseline

**Audit Date:** 2026-11-27  
**Product Title:** Kaam Setu (काम सेतु / ಕೆಲಸ ಸೇತು)  
**Evaluator:** Principal Product Designer & Senior Frontend Architect  

---

## 1. Executive Summary & Existing Experience Observations
The functional foundation of Kaam Setu across Phase 0 through Phase 15 is robust: 144 automated tests pass, the backend API and Python AI matching service execute reliably, and database collections persist to disk. However, the existing user interface in `apps/web/src/app/page.tsx` was structured as an expansive single monolithic client component (>4800 lines) with several areas for startup-grade product enhancement:

1. **Brand Identity & Vector Assets:**
   - The brand currently relies on basic text rendering and a rudimentary inline letter box ("क").
   - Missing official SVG brand assets, vector logo, monochrome variants, favicon, and PWA icon manifest (`manifest.json`).
2. **Design Tokens & Visual Hierarchy:**
   - Tailwind config has basic primary/secondary colors but lacks semantic tokens for surfaces, elevation, border-subtle, text-secondary, interactive focus rings, and high-contrast accessibility ratios.
3. **Information Density & Progressive Disclosure:**
   - Navigation tabs contain over 20 horizontal buttons scrolling across the screen, creating high cognitive load for blue-collar trade workers.
   - Workers need a dedicated mobile-first shell (bottom navigation: Home, Jobs, My Work, Earnings, Profile) with prominent Kannada/Hindi voice cues.
   - Employers and site managers need structured enterprise workspaces with clear worksite metrics, scheduling calendars, and live worker arrival cards.
4. **PWA & Offline Preparedness:**
   - Missing `apps/web/public/manifest.json`, standard application icons (192px, 512px SVG), and service worker offline caching headers.
5. **Low-Literacy & Multilingual Interaction:**
   - Multilingual strings in English, Hindi, and Kannada are partially inline; need centralized translation dictionaries for currency (`₹`), statutory overtime badges, and voice prompts.

---

## 2. Refinement Architecture Plan
- **Token System:** Extended `tailwind.config.ts` and `globals.css` with semantic color, typography, and elevation tokens.
- **Brand Assets:** Original Kaam Setu bridge/connection logo SVG (`brand-logo.svg`, `favicon.svg`, `icon-192.svg`, `icon-512.svg`).
- **PWA Manifest:** Full web app manifest with standalone display, orientation rules, and theme colors `#103F32`.
- **Role-Aware Shells:**
  - *Worker Experience:* Mobile bottom navigation bar, quick voice copilot toggle, large touch targets (>=44px), wage breakdown in integer paise.
  - *Employer Experience:* Desktop sidebar / tabbed control center, multi-worksite overview, live GPS tracking arrival card.
