# Design System: Smart Wet & Dry Waste Segregator — Blynk IoT Multi-Page Cockpit

## 0. Dials
VARIANCE: 7 | MOTION: 8 | DENSITY: 6

## 1. Atmosphere
Multi-page precision environmental hardware cockpit — calm, matte dark-obsidian and graphite surfaces anchored by `1px` architectural hairline dividers, calibrated millimeter/percentage ruler ticks, and choreographed mechanical animations split cleanly across four dedicated views (`Control & Twin`, `Telemetry Analytics`, `Event Ledger`, `Blynk & Wiring`).

## 1b. Signature element (mandatory, exactly one)
**The Calibrated Split-Axis Diverter Spine** — A technical CAD-style cross-section of the dual-bin segregator featuring calibrated vertical cm/% wall ticks, interlocking servo gears with a live `30°—90°—150°` protractor sweep needle, and a shared `WET ◀ 0—100% ▶ DRY` split-axis scale that translates physical sorting mechanics directly into telemetry.
Sustained in: the Overview Telemetry Strip (`WET ◀ — ▶ DRY` ledger), the Hardware Twin Chamber (wall ruler ticks + servo protractor needle), the Analytics Progressive Chart (`85%` threshold rule + calibrated Y-ticks), the Event Ledger, and the Blynk & Wiring Reference Page.

## 2. Palette and roles
- **Obsidian Base** (`#090a0d`) — primary viewport canvas (`min-h-[100dvh]`; never `#000000`)
- **Graphite Surface** (`#111318`) — primary architectural panels and hairline-divided zones
- **Slate Recessed** (`#171a21`) — recessed instrument wells, control tracks, and form inputs
- **Hairline Border** (`#262a34`) — `1px` structural dividers replacing heavy elevated boxes
- **Chalk Ink** (`#f1f3f5`) — primary typography and crisp numeric telemetry
- **Ash Muted** (`#8b92a1`) — secondary labels, units, and timestamps
- **Verdigris Accent** (`#1f9d8b`, sat 67% < 80%) — singular primary accent for active route, mode toggles, focus-visible rings, and ready-state actions
- **Steel Blue Data** (`#4b8bbe`) — muted semantic channel for Wet compartment telemetry & fill
- **Warm Stone Data** (`#c4c9d4`) — muted semantic channel for Dry compartment telemetry & fill
- **Ochre Warning** (`#ca8a04`) — near-full bin & paused system warnings
- **Brick Alert** (`#dc2626`) — bin-full threshold alarm and inline API errors

## 3. Typography
- Display & UI Sans: `IBM Plex Sans Arabic` (clean technical geometry, tight display tracking, hierarchy by weight and contrast — never `Inter`, no serif in dashboard UI)
- Mono / Data: `JetBrains Mono` with `font-variant-numeric: tabular-nums` for ALL percentages, cm depths, Virtual Pins (`V0`–`V9`), servo angles, counts, and timestamps

## 4. Components & Multi-Page Architecture
- **Page 1 (`overview`):** Focused Control & Digital-Twin view (Telemetry Strip + Hardware Twin + Actuator Controls).
- **Page 2 (`analytics`):** Dedicated Analytics view (progressive Bezier telemetry chart + Split-Axis Chamber Performance breakdown).
- **Page 3 (`logs`):** Dedicated Event & Command Ledger (staggered row reveal, category filters, CSV export, actionable empty state).
- **Page 4 (`settings`):** Dedicated Blynk Cloud Configuration + ESP32/ESP8266 GPIO & Virtual Pin Reference table.
- **Buttons & Inputs:** Minimum `44px` tap target, tactile `:active` feedback (`translateY(1px) scale(0.99)`), explicit labels ABOVE inputs, inline validation below.

## 5. Layout
- Asymmetric desktop grid (`7 / 5` split), contained in `max-width: 1400px` centered, `min-height: 100dvh` (never `100vh`/`h-screen`), collapsing cleanly to single column below `768px` with zero horizontal overflow at `320px`.

## 6. Motion
- Choreographed `transform`/`opacity`-only tier strictly gated under `@media (prefers-reduced-motion: no-preference)` with content visible by default:
  - Interlocking dual servo gears (`+angle * 2` and `-angle * 2.5`) + protractor needle sweep
  - Moisture probe horizontal scan sweep + meniscus impact ripple on parcel landing
  - Dual-layer counter-drifting liquid waves + rising micro-bubbles + ultrasonic sonar arcs
  - Page glide transitions (`pageGlideIn`), staggered KPI/log cascades, and progressive chart curve draw-in

## 7. Anti-patterns (BANNED)
- No `Inter`, no serif fonts in dashboard UI, no pure `#000000`, no neon/purple glows, no radial background blobs.
- No emojis as UI icons (use `@mui/icons-material` consistently).
- No identical boxed KPI cards in a row; no circular neon gauges.
- No fake round numbers (`50%`, `99.9%`) -> organic telemetry (`41.6%`, `57.3%`, `23.8%`).
- No AI copy clichés ("Elevate", "Seamless", "Next-Gen", "Unleash").
- No `100vh` / `h-screen` and no floating input labels.
