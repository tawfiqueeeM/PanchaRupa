# PanchaRupa | Antigravity engineering handover
16 December 2026 · Base 20f2d8b · Branch codex/engineering-audit-01

## Start here
Work from this branch. Fetch it before making changes. Keep any local work on a separate branch and reconcile it before merging. The hosted Pages site may still serve main. Review the diff and run the checks below before proposing a merge.

The engineering changes are ready for browser acceptance. Preserve the six rooms, both tea routes, four vendor views, tours and mobile controls. Keep simulated tags and measured data clearly distinguishable. No PLC hardware or manufacturer runtime has been validated.

## First task for Antigravity
Run the branch locally with python -m http.server 8080. Open /demos/virtual-factory/ on desktop and mobile. Capture screenshots and browser console errors for each failed step. Check network responses for the snapshot, Three.js and the PLC source files. The engineering environment could run tests but had no working Chromium binary.

| Priority | Screen | Acceptance test |
|---|---|---|
| 1 | Virtual factory warehouse | With a passing snapshot, fixed standard shows about 3,072.69 kg and fixed buffer about 3,122.69 kg. Simulate one dispatch and expect exactly 10 kg less. Switch policy and back. Dispatch history is per policy and resets on reload. Block the JSON request and confirm unavailable stock and disabled dispatch. |
| 2 | Sustainability | Add variable input controls and output display using the API below. Keep the existing 200 kg incident replays available and label them as fixed scenarios. |
| 3 | Intake, green, golden, robot | Use normal controls to process one batch. Repeat completion and reset. Verify one delivery, one production credit and no empty sealed carton. Test the robot interruption and rework path. |
| 4 | Dryer and withering | Compare 30 one-minute steps with one 30-minute advance. Verify fan loss and restart. At 50% initial moisture and 45% target, both forecast and stepping should remain at 50% under default ambient conditions. |
| 5 | Inventory | Reserve 0.040 kg on a released lot. Verify three decimal places, then dispatch once. Reject duplicate orders and over-allocation. Confirm a held lot remains blocked. |
| 6 | Roster and auction | Open the overlap fixture and verify reduced coverage. Raise the baseline reserve to BDT 400/kg. Expect HOLD and cleared proceeds. Lower it to 200 and verify Chattogram returns. |
| 7 | Remaining demos | Smoke-test grading, packing, procurement, scheduling, finance, maintenance, data platform, BMS and payroll. Check invalid input feedback, reset, exports where offered, tours, dark mode and narrow screens. |

## Data contracts and limitations
- The 3D dashboard reads simulation.policies[policyKey].meanClosingInventoryKg from shared/data/factory-snapshot.json. This is an ensemble mean at crop-year close. Demo dispatches are local adjustments. They do not write to SQL or change the annual model. Keep this attribution visible. The 3D line still uses illustrative state and rates.
- Import SustainabilityEngine from projects/sustainability/js/sustainability-engine.js. Call the static method dryingBalance with inputLeafKg, leafMoisturePercent, targetMoisturePercent and optional wetRejectKg, dryProductLossKg, energyKwh. Catch RangeError. Display releasedKg, evaporatedKg, solidsKg and kwhPerReleasedKg. Null means unavailable. Solids are part of dried product, never an additional output. Wet rejects share inlet moisture. Dry product loss is in kg at final moisture. Energy is supplied by the caller. At 200 kg, 78% to 3%, zero losses, expect 45.361 kg released and 154.639 kg water removed. Keep packaging separate.
- Use stepLine for tea sequences. Direct completeBatch returns false. Roller and dryer transitions are internal. Dryer stepTime accepts positive steps up to 1440 minutes and subdivides at one minute. Withering forecasts use the same step model as the live chart.
- Inventory accepts kg to whole-gram resolution. Update labels where necessary. Do not round before accounting. Roster coverage counts a worker minute once. Infeasible overlaps still need reassignment. Auction recommendedVenueId may be null. Scheduling rejects malformed HH:MM with RangeError. Grading bounds occupancy, payroll rejects fractional shifts and procurement bounds hours.
- Break-even uses whole kg rounded up. Data checks reject net delivery mass exceeding gross. These changes do not calibrate equipment or certify costs.

## Evidence and reproducibility
Run from the repository root with Node and Python. Keep the Python environment consistent for comparisons. The integration command rewrites the snapshot with new timestamps.

```sh
node --test projects/*/tests/*.test.js
python db/verify.py
python plc/plc_verify.py
python sim/test_sim.py
python sim/season_check.py
python integrate.py
```

Local results were 110 JS tests and seven Python simulation tests passed. Database, both PLC checks and integration passed. Re-run after UI changes. If rerunning the full benchmark, keep sim/simulation_results.json aligned with the snapshot's simulation object.

## Research interpretation
The benchmark now starts on March 1, zero-based day 59 in a 365-day year. The standalone default remains January 1. To reproduce the previous calendar use run_paired_benchmark(seed=42, replications=1000, config_overrides={"startDayOfYear":0}). A single crop year is not a steady-state study.

The new benchmark uses seeds 42–1041 across four policies. All four reach 100% winter fulfilment under baseline inputs. Fixed and seasonal absorption costs average BDT 401.86 and 357.51 per kg respectively. These are simulated values. Review older report figures and fallback panels before publication.

In sim/season_check.csv, 50 paired seeds per harvest level compare fixed staffing with and without the buffer. At 60% harvest, winter fill rises from 48.54% to 52.77% and annual fulfilled mass remains 6,271.94 kg. At normal harvest the buffer reduces annual fulfilled volume by 50 kg in that smaller run. Report the seasonal trade-off. These exploratory scenarios do not establish policy superiority. Further work includes demand calibration, carry-over inventory, multiple years and uncertainty estimates.

## Return to Codex
Provide the branch and commit, changed files, pass/fail matrix for all demos, screenshots, console errors, remaining mocks and any required API changes. Keep the existing regression tests. Do not merge or deploy as part of the visual review. Subsequent engineering work includes linking real lot transactions across departments, physical calibration and expanding PLC coverage beyond the two tested blocks.
