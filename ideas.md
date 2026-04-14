# FRSH CO — Order 2121 Dashboard · Design Brainstorm

## Approach A — "Editorial Sportswear"
<response>
<text>
**Design Movement:** High-fashion editorial meets operational clarity — think Celine meets Bloomberg Terminal.

**Core Principles:**
- Stark black sidebar with razor-thin accent lines
- Data presented as editorial spreads, not tables
- Every number has a typographic hierarchy: label tiny/muted, value large/bold
- Negative space is aggressive — sections breathe

**Color Philosophy:** Near-black (#0D0D0D) base, off-white (#F7F5F0) content areas, single accent in warm amber (#D4A017). Amber signals action and urgency without screaming.

**Layout Paradigm:** Fixed left sidebar (64px collapsed / 240px expanded). Main area splits into a top KPI strip + content grid below. No centered layouts. Content bleeds to the right edge.

**Signature Elements:**
- Thin 1px amber horizontal rules separating sections
- SKU codes displayed in monospace (JetBrains Mono) alongside product names in serif (Playfair Display)
- Status pills: minimal, text-only with left border accent

**Interaction Philosophy:** Sidebar nav glides open. Table rows highlight with a left amber border on hover. Charts animate in on mount with a 400ms ease-out.

**Animation:** Staggered entrance for KPI cards (50ms delay each). Bar chart bars grow from bottom. Sidebar items slide in from left on expand.

**Typography System:**
- Display/headings: Playfair Display Bold
- Data labels: JetBrains Mono 11px
- Body/nav: DM Sans 14px
</text>
<probability>0.07</probability>
</response>

## Approach B — "Clean-Room Operations" ← SELECTED
<response>
<text>
**Design Movement:** Swiss International Typographic Style applied to fashion ops — Helvetica Neue discipline with a warm industrial palette.

**Core Principles:**
- Grid-breaking asymmetric layout: sidebar + content with deliberate column misalignment
- Typography does the heavy lifting — no decorative elements
- Color is purely functional: status, urgency, category
- Data density is high but never cluttered — spacing is the separator

**Color Philosophy:** Warm white (#FAFAF8) background, charcoal (#1C1C1E) text, deep teal (#0E4D4D) as primary brand, coral (#E8533A) for alerts/CTAs. Teal references fabric/textile industry; coral is the "action" color.

**Layout Paradigm:** Persistent left sidebar (220px). Header bar with breadcrumb + search. Main content uses a 12-column grid with intentional column skipping. KPI cards span 3 cols each. Tables go full-width.

**Signature Elements:**
- Category color-coded left border on product cards (3px solid)
- Size badges rendered as small pill grid (XS S M L XL XXL) with fill proportional to quantity
- Supplier tags with subtle background tint

**Interaction Philosophy:** Hover on table rows reveals a quick-action strip. Clicking a product card expands an inline detail panel (no modal). Filters animate as chips.

**Animation:** Page sections fade+slide up on first load (framer-motion). Table rows stagger in. Charts draw with a 600ms spring.

**Typography System:**
- Headings: Space Grotesk 700
- Body/tables: Inter 400/500
- Monospace data (SKU, PO#): IBM Plex Mono
</text>
<probability>0.08</probability>
</response>

## Approach C — "Brutalist Ledger"
<response>
<text>
**Design Movement:** New Brutalism meets fashion-week lookbook — raw structure, oversized type, unexpected color.

**Core Principles:**
- Oversized REF numbers as background watermarks
- Tables styled as ledger sheets with visible grid lines
- Color blocks as section dividers, not just accents
- Everything is slightly too big — commanding presence

**Color Philosophy:** Pure white (#FFFFFF) + jet black (#111111) base. Acid green (#B5FF4D) as the sole accent. Acid green on black = energy, urgency, fashion-forward.

**Layout Paradigm:** No sidebar — top navigation bar only. Full-width sections stacked vertically. Each section has a full-bleed color block header. Tables take 100% width.

**Signature Elements:**
- Giant REF numbers (200px, 5% opacity) behind each product section
- Thick 4px black borders on cards
- "FRSH" wordmark repeated as a watermark pattern

**Interaction Philosophy:** Aggressive hover states — full background color flip. Filter buttons are large, toggle-style. No subtle animations — things snap into place.

**Animation:** Snap transitions only. No easing. Section headers slide in from the left on scroll.

**Typography System:**
- Everything: Bebas Neue (display) + Courier New (data)
- No size hierarchy — just weight and color
</text>
<probability>0.06</probability>
</response>

---

## Selected Design: **Approach B — "Clean-Room Operations"**

Rationale: Balances the professional, data-dense needs of a fashion order management tool with a warm, approachable aesthetic. The teal/coral palette is distinctive without being distracting. The asymmetric sidebar layout maximizes screen real estate for data while keeping navigation persistent and clear — ideal for tablet use.
