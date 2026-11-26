# ShramSetu AI — UI/UX Design System & Accessibility Specification

**Design Identity:** Industrial, Modern Indian Workforce Operating System  
**Color Palette:** Forest Green & Amber Industrial Palette (High-Contrast & WCAG 2.2 AA compliant)  
**Typography:** Inter (Latin) paired with Noto Sans Devanagari (Hindi) and Noto Sans Kannada (Kannada)  

---

## 1. Design Token Palette

```css
:root {
  /* Brand Primary & Greens */
  --color-brand-primary: #103F32;       /* Deep Forest Green (Trust, Authority, Stability) */
  --color-brand-secondary: #16936A;     /* Vibrant Mint Green (Action, Verified Status, Success) */
  --color-brand-accent: #F59E0B;        /* Safety Amber (Alerts, Active Dispatch, Badges) */
  --color-brand-emergency: #DC2626;     /* SOS Red (Urgent safety, Emergency assistance) */

  /* Surface Neutrals */
  --color-bg-light: #F8FAFC;            /* Clean light slate background */
  --color-surface-card: #FFFFFF;        /* Pure white elevated cards */
  --color-text-primary: #0F172A;        /* Deep slate text (High contrast ratio > 11:1) */
  --color-text-secondary: #475569;      /* Muted text (Contrast ratio > 5.2:1) */
  --color-border-subtle: #E2E8F0;       /* Crisp border separator */

  /* Dark Mode Surfaces */
  --color-bg-dark: #0F172A;             /* Slate 900 */
  --color-surface-card-dark: #1E293B;   /* Slate 800 */
}
```

---

## 2. Low-Literacy & Voice-First Interaction Patterns

To empower users with limited literacy or digital fluency:

1. **Audio First Cueing:** Every key action card, job requirement, and agreement clause features an audio speaker button that reads out the text aloud in Hindi, Kannada, or English using synthesized regional voice.
2. **Iconographic Scaffolding:** Trade categories are paired with distinct, universally recognizable icons (e.g., Trowel for Masonry, Pipe Wrench for Plumbing, Paint Roller for Painting, Hammer for Carpentry).
3. **Color-Coded Status Pills:**
   - 🟢 `ACCEPTED / ACTIVE`: Green badge indicating safe, confirmed status.
   - 🟡 `OFFER PENDING`: Pulsing Amber indicating urgent action needed.
   - 🔴 `EMERGENCY / DISPUTED`: Bold Red with clear phone and help shortcuts.
4. **Target Touch Area:** Every interactive element has a minimum touch target size of **48x48 CSS pixels** with generous tap padding.

---

## 3. Responsive Breakpoints & Viewport Architecture

- **Mobile Viewport (`360px - 480px`):** Single column, bottom navigation bar with 4 persistent tabs (`Home`, `Nearby Jobs`, `Earnings`, `Profile`), floating voice microphone button.
- **Tablet / Split Viewport (`768px - 1023px`):** Master-detail list/map view with responsive bottom sheet.
- **Desktop Portal (`1024px+`):** Multi-pane operations dashboard for contractors and enterprise owners with site dispatch radars, live workforce rosters, and analytics charts.
