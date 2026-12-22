from pathlib import Path
import pandas as pd

data_dir = Path(__file__).resolve().parent
for path in data_dir.glob("*.csv"):
    print(f"Processing {path.name}...")
    df = pd.read_csv(path)
    changed = False
    if "historical_10yr_baseline_yield_kg_ha" in df.columns and "historical_baseline_yield_q_acre" in df.columns:
        df["historical_baseline_yield_q_acre"] = (
            df["historical_10yr_baseline_yield_kg_ha"] / 247.105
        ).round(2)
        changed = True

    if "yield_kg_ha" in df.columns and "yield_q_acre" in df.columns:
        df["yield_q_acre"] = (df["yield_kg_ha"] / 247.105).round(2)
        changed = True

    if changed:
        df.to_csv(path, index=False)
        print(f"Fixed conversions in {path.name}")
