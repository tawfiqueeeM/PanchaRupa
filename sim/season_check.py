"""Paired inventory sensitivity. Run from repo root with python sim/season_check.py."""
from statistics import mean
from factory_des import TeaFactoryDES
from policies import build_policy_config


def compare(harvest_fraction, replications=50):
    rows = []
    for policy in ("fixed_standard", "fixed_buffer"):
        cfg = build_policy_config(policy)
        harvest = cfg["seasonalHarvestProfile"]
        harvest["monthlyFreshLeafKg"] = [kg * harvest_fraction for kg in harvest["monthlyFreshLeafKg"]]
        model = TeaFactoryDES(cfg)
        runs = [model.run(seed=42+i, include_traces=True) for i in range(replications)]
        rows.append((policy,
                     mean(r["winterDormancyResilience"]["winterOrderFulfillmentPct"] for r in runs),
                     mean(r["_diagnostics"]["totalOrdersFulfilledKg"] for r in runs),
                     mean(r["closingInventoryKg"] for r in runs)))
    return rows


if __name__ == "__main__":
    print("harvest_fraction,policy,winter_fill_pct,annual_fulfilled_kg,closing_kg")
    for fraction in (1.0, 0.7, 0.6):
        for name, fill, sold, stock in compare(fraction):
            print(f"{fraction},{name},{fill:.2f},{sold:.2f},{stock:.2f}")
