# PanchaRupa | Antigravity → Codex Browser Acceptance Handover

**Date:** 17 December 2026  
**Branch:** `antigravity/browser-acceptance-01` (branched from `codex/engineering-audit-01` @ `e642c3b`)  
**Merge / Deploy Status:** **Not merged to `main` and not deployed** (per `docs/ANTIGRAVITY_HANDOVER.md`).

---

## 1. Summary of UI Changes Made

1. **Sustainability Variable-Input Calculator (`demos/sustainability/index.html`, `demos/sustainability/app.js`):**
   - Relabeled the existing 200 kg scenario selector as **Fixed 200 kg Incident Scenario** (`Fixed Scenario: ...`).
   - Added a **Variable Drying Mass & Energy Balance (Packaging Excluded)** section wired to `SustainabilityEngine.dryingBalance(...)` with inputs for `inputLeafKg`, `leafMoisturePercent`, `targetMoisturePercent`, `wetRejectKg`, `dryProductLossKg`, and optional `energyKwh`.
   - Displays `releasedKg`, `evaporatedKg`, `solidsKg`, and `kwhPerReleasedKg` (`Unavailable` when `energyKwh` is blank/`null` or `releasedKg === 0`), and catches `RangeError` with an inline alert banner.
2. **Tea Auction Reserve Slider Max (`demos/tea-auction-planning/index.html`):**
   - Raised `#reserveSlider` `max` from `300` to `400` so `BDT 400.0 / kg` can be tested directly in the UI.
3. **Snapshot Refresh (`shared/data/factory-snapshot.json`):**
   - Regenerated via `python integrate.py` after the final UI edits.

---

## 2. Browser Acceptance Matrix (All 20 Demos)

| Priority | Demo | Status | Exact Observed Values & Notes | Console / Network Errors |
|---|---|---|---|---|
| **P1** | `/demos/virtual-factory/` (Load & Assets) | **PASS** *(minor 404)* | `factory-snapshot.json`, `three.module.js`, `OrbitControls.js`, `FB_WitheringAirflowControl.st`, and `FB_DryerSafetyControl.st` all `200 OK`. Tour dismissed via `Skip`. | `GET /favicon.ico [404]` |
| **P1** | `/demos/virtual-factory/` (R06 Policy & Dispatch) | **PASS** | `fixed_standard`: `3,072.69 kg` → `+10 kg dispatch` → `3,062.69 kg` (`dispatched_session_kg: 10 kg`). `fixed_buffer`: `3,122.69 kg` (`0 kg`). Back to `fixed_standard`: `3,062.69 kg` (`10 kg`, per-policy history). | None |
| **P1** | `/demos/virtual-factory/` (4 Vendor Tabs & Mobile) | **PASS** *(minor overlap)* | Siemens, ABB, Beckhoff, and Rockwell tabs update hardware table & protocol chips cleanly. Mobile `390×844` stacks with 0 JS errors (bottom waypoint bar slightly overlaps open drawer bottom). | None |
| **P2** | `/demos/sustainability/` | **PASS** | Variable balance (`200 kg`, `78% → 3%`, `0` losses): Released `45.361 kg`, Evaporated `154.639 kg`, Solids `44.000 kg`, SEC `Unavailable`. With `48.6 kWh`: `1.071 kWh/kg`. Invalid target `95%`: `"Invalid drying conditions"` alert + `Unavailable`. | `GET /favicon.ico [404]` |
| **P3** | `/demos/leaf-intake/` | **PASS** | `L-001` (`120.00 kg`) → `COMPLETED`, 1 ledger row (`DELIVERED`), transfer buttons disabled (no duplicate credit). Reset → `READY`, ledger cleared. | None |
| **P3** | `/demos/green-tea-sequence/` | **PASS** | `B-G01` (`120 kg`) → `COMPLETED`, `30.00 kg`, 1 ledger row (`125 min`). Repeat step blocked (`30.00 kg` unchanged). Reset → `IDLE`, `0.00 kg`. | None |
| **P3** | `/demos/golden-tea-sequence/` | **PASS** | `B-O01` (`40 kg`) → `COMPLETED`, `10.00 kg`. Repeat step blocked (`10.00 kg` unchanged). Reset → `IDLE`, `0.00 kg`. | None |
| **P3** | `/demos/robotic-packing/` | **PASS** | Auto-Pack → `CTN-50G-001` (`12 bottles`, `SEALED`), `1` dispatched (no empty sealed). Armed `Interrupted Pick Fault` → `INTERRUPTED_HOLD`; `Purge & Home Recovery` → `IDLE`, `PURGED DEFECTIVE: 1`. | None |
| **P4** | `/demos/dryer-control/` | **PASS** | Start + Step +2m → `HEATING ACTIVE`, PV `45.7°C`, Heat `100.0%`. Trip Fan Proof → `SAFETY TRIP`, Heat `0.0%`. Ack → Restore Fan → Deliberate Restart → Step +2m → `HEATING ACTIVE`, PV `61.1°C`. | None |
| **P4** | `/demos/withering-airflow/` | **PASS** | `50%` initial vs `45%` target under default ambient (`25°C / 65% RH`): Run A & Run B forecast (0.0h–12.0h) and `+1 Hour` step both remain at `50.0%`. | None |
| **P5** | `/demos/inventory-and-fulfillment/` | **PASS** | Scenario 3 (`LOT-G01-REL`, `4.000 kg`): reserved `0.040 kg` → `Avail: 3.960 kg`, `Res: 0.040 kg`, order `Qty (kg): 0.040` (3 decimals preserved). | None |
| **P6** | `/demos/worker-shift-planning/` | **PASS** | Overlap fixture: `INFEASIBLE` (`0 gaps, 1 conflicts`), Coverage `89%` (`330 / 370 min`), `DOUBLE_BOOKING_CONFLICT` on Lead Tea Master. | None |
| **P6** | `/demos/tea-auction-planning/` | **PASS** | Reserve `BDT 400/kg` → `HOLD`, Best Net Price `—`, all 3 venues `WITHDRAW_HOLD`. Reserve `BDT 200/kg` → `CHATTOGRAM` (`BDT 239.04`, Proceeds `BDT 239,037.5`). | None |
| **P7** | Remaining 9 Demos (`grading-and-routing`, `packing-and-reject`, `leaf-procurement`, `production-scheduling`, `costing-and-margin`, `maintenance-planning`, `factory-data`, `building-automation`, `staffing-and-payroll`) | **PASS** | All 9 demos loaded and responded cleanly to primary scenario/action interactions with **0 JS/console errors**. | None |

---

## 3. Remaining Mocks, Limitations & Minor Polish Notes

- **Simulated vs. Measured Data:** The 3D Virtual Factory reads crop-year closing stock (`simulation.policies[policyKey].meanClosingInventoryKg`) from `shared/data/factory-snapshot.json`; session dispatches are local UI adjustments only and do not write to SQLite.
- **No Physical Hardware Runtime:** PLC tags and 4-vendor mappings are simulated in JS and verified against `FB_DryerSafetyControl.st` / `FB_WitheringAirflowControl.st` via `plc/plc_verify.py`.
- **Minor UI Polish:**
  - Add a root `favicon.ico` (or `<link rel="icon" href="data:,">`) to eliminate the `GET /favicon.ico 404` console log.
  - On narrow mobile (`390×844`) in `demos/virtual-factory/`, add extra bottom clearance when drawers are open so the waypoint dock does not overlap the drawer footer.
  - Accessibility: a few form controls in `inventory-and-fulfillment` and `tea-auction-planning` lack explicit `<label for="...">` associations (flagged by Chrome DevTools a11y audit, 0 functional errors).

---

## 4. Verification Suite Re-Run (After Final UI Edits)

- `node --test projects/*/tests/*.test.js` — **110/110 passed**
- `python db/verify.py` — **PASS**
- `python plc/plc_verify.py` — **PASS**
- `python sim/test_sim.py` — **PASS (7/7)**
- `python sim/season_check.py` — **PASS**
- `python integrate.py` — **PASS (`overallStatus=PASS`)**
