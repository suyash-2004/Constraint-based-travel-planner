# Design System Document: The Celestial Voyager

## 1. Overview & Creative North Star
**Creative North Star: "The Ethereal Navigator"**

This design system moves away from the rigid, grid-locked structures of traditional SaaS. Instead, it embraces a high-end editorial feel characterized by **intentional fluidity**. For a constraint-based travel planner, the UI must feel as vast as the destinations it suggests while maintaining the precision of AI-driven logic. 

We achieve a "signature" look by utilizing **asymmetric compositions** and **overlapping glass surfaces**. Elements should never feel "boxed in"; they should feel like they are floating in a deep, atmospheric space. By prioritizing breathing room (negative space) and tonal depth over structural lines, we create an experience that feels premium, futuristic, and effortless.

---

### 2. Colors: Tonal Depth & The "No-Line" Rule
The color palette is rooted in deep space (`background: #0c0e12`) and punctuated by ionized gas glows.

*   **Primary (Teal Glow):** `#99f7ff` — Use for high-action focal points and primary active states.
*   **Secondary (Nebula Purple):** `#ac89ff` — Use for AI-generated suggestions and navigational accents.
*   **Tertiary (Electric Blue):** `#69daff` — Use for supplemental data visualization and interactive hints.

#### The "No-Line" Rule
**Strict Mandate:** 1px solid borders are prohibited for sectioning. Boundaries must be defined solely through background color shifts or tonal transitions.
*   **Instead of a border:** Place a `surface_container_low` card atop a `surface` background.
*   **Nested Depth:** Use the hierarchy of `surface_container` tokens (Lowest to Highest) to create a sense of physical stacking. An inner detail pane should be `surface_container_high` sitting within a `surface_container` parent.

#### The "Glass & Gradient" Rule
To achieve a custom, non-template feel, all floating panels (modals, dropdowns, floating nav) must utilize **Glassmorphism**:
*   **Surface:** Use `surface_variant` at 60% opacity.
*   **Effect:** `backdrop-filter: blur(24px)`.
*   **Signature Gradients:** Main CTAs should transition from `primary` to `primary_container` at a 135-degree angle to provide a "liquid" visual soul.

---

### 3. Typography: The Editorial Scale
We use a mix of **Space Grotesk** for technological authority and **Manrope** for human-centric readability.

*   **Display (Space Grotesk):** Large, airy, and bold. Use `display-lg` (3.5rem) for hero destination titles. Increase letter spacing slightly (-0.02em) for a high-fashion look.
*   **Headlines (Space Grotesk):** Use `headline-md` (1.75rem) to introduce new "Constraint" blocks (e.g., "Budget Settings").
*   **Body (Manrope):** Use `body-lg` (1rem) for all descriptive text. Manrope’s geometric nature complements the futuristic theme while remaining highly legible.
*   **Labels (Inter):** Reserved for technical metadata and micro-copy. Use `label-md` in uppercase with 0.05em letter spacing for a "system readout" aesthetic.

---

### 4. Elevation & Depth: Tonal Layering
Traditional shadows are too heavy for this system. We use **Ambient Illumination**.

*   **The Layering Principle:** Stacking `surface_container_low` (lowest layer) to `surface_container_highest` (closest to user).
*   **Ambient Shadows:** For floating elements, use a multi-layered shadow:
    *   Layer 1: `0 4px 20px rgba(0, 0, 0, 0.4)`
    *   Layer 2: `0 0 40px rgba(153, 247, 255, 0.08)` (A subtle tint of the `primary` color to simulate light bounce).
*   **The "Ghost Border" Fallback:** If a separation is required for accessibility, use `outline_variant` at 15% opacity. Never use 100% opaque lines.

---

### 5. Components

#### Interactive Sliders (Constraint Inputs)
*   **Track:** `surface_container_highest` with a height of 4px.
*   **Fill:** A gradient from `secondary` to `primary`.
*   **Thumb:** A 24px circle using `primary` with a 4px white inner glow to look like a "pulsing star."

#### Multi-Select Chips
*   **Default:** `surface_container_low` with a `xl` (3rem) corner radius.
*   **Selected:** Background `secondary_container`, text `on_secondary_container`.
*   **Interaction:** On hover, a subtle scale-up (1.05x) and a `secondary` outer glow.

#### Timeline Cards (Itinerary View)
*   **Layout:** Forbid divider lines. Use `spacing.8` (2.75rem) to separate days.
*   **Styling:** Large `lg` (2rem) rounded corners. Use `surface_container` for the card body. 
*   **Visual Hook:** A vertical "glow-path" using a 2px `secondary_dim` line that blurs out at the edges to connect travel events.

#### Animated Progress Bars
*   **Background:** `surface_container_lowest`.
*   **Indicator:** An indeterminate "shimmer" effect using a gradient of `primary` to `tertiary`. 
*   **Motion:** Use a "Bezier 0.4, 0, 0.2, 1" curve for a snappy, premium feel.

#### Input Fields
*   **Base:** `surface_container_low` with `md` (1.5rem) corners.
*   **Focus State:** The "Ghost Border" becomes 40% opaque `primary`, and the background shifts to `surface_container`.

---

### 6. Do's and Don'ts

#### Do
*   **Do** embrace asymmetry. If a timeline is on the left, let the right side have large, open negative space for a destination image.
*   **Do** use `roundedness.xl` (3rem) for containers that hold high-level AI insights.
*   **Do** use micro-interactions. A button should feel like it "warps" slightly (scale: 0.98) when pressed.

#### Don't
*   **Don't** use pure white (#FFFFFF) for text. Use `on_surface` (#f6f6fc) to maintain the dark-mode atmosphere.
*   **Don't** use standard "Drop Shadows." Always use the Tonal Layering or Ambient Shadow methods described above.
*   **Don't** use 90-degree corners. Everything in the travel planner should feel "eroded" and soft, like a pebble in a stream, using a minimum of `24px` (`md`) radius.