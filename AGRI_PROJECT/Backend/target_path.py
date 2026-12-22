"""
AgriSampada - Target Achievement Path Engine
Analyzes the farmer's financial target, calculates the revenue gap, and systematically
generates model-supported decision pathways (crop substitutions, climate adaptations,
and combined strategies) using the existing trained ML pipeline.
"""

import config
import predictor
import scenario_engine


def evaluate_target_paths(current_plan, target_revenue):
    """
    Evaluate candidate interventions to close the gap toward target_revenue.
    """
    is_valid, err = scenario_engine.validate_farm_plan(current_plan)
    if not is_valid:
        raise ValueError(err)

    try:
        target_revenue = float(target_revenue)
        if target_revenue <= 0 or not (target_revenue < float("inf")):
            raise ValueError("Target revenue must be a positive finite amount in rupees.")
    except (ValueError, TypeError):
        raise ValueError("Target revenue must be a valid positive number.")

    # 1. Evaluate Current Plan Baseline
    curr_pred = scenario_engine.execute_plan_prediction(current_plan)
    curr_rev = curr_pred["expected_amount_rs"]
    curr_risk = curr_pred["risk_score"]
    curr_yield = curr_pred["predicted_yield_q_acre"]
    target_gap = max(0, int(round(target_revenue - curr_rev)))
    surplus = max(0, int(round(curr_rev - target_revenue)))
    initially_achieved = (curr_rev >= target_revenue)

    # Climate baseline for relative interventions
    climate_defaults = predictor.get_district_climate_defaults(
        current_plan["state"], current_plan["district"]
    )
    base_rain = float(current_plan.get("rainfall_mm") or climate_defaults["annual_rainfall_mm"])
    base_temp = float(current_plan.get("temperature_c") or climate_defaults["annual_mean_temp_c"])

    candidate_evaluations = []

    # -------------------------------------------------------------
    # Category A: Crop Substitution Interventions
    # -------------------------------------------------------------
    for alt_crop in config.SUPPORTED_CROPS:
        if alt_crop == current_plan["crop"]:
            continue

        mod = {"crop": alt_crop}
        res = scenario_engine.simulate_scenario(current_plan, mod, target_revenue)
        p = res["prediction"]
        rev_gain = p["expected_amount_rs"] - curr_rev
        rem_gap = max(0, int(round(target_revenue - p["expected_amount_rs"])))
        risk_diff = round(p["risk_score"] - curr_risk, 1)

        candidate_evaluations.append({
            "id": f"crop_{alt_crop.lower().replace('/', '_')}",
            "name": f"Switch Crop: {current_plan['crop']} → {alt_crop}",
            "category": "Crop Switch",
            "category_key": "crop_change",
            "steps": [
                f"Replace {current_plan['crop']} with {alt_crop} across your {current_plan['area_acres']} acres.",
                f"Utilize standard {alt_crop} cultivation practices suited for {current_plan['soil_type']} soil."
            ],
            "modified_params": {"crop": alt_crop},
            "predicted_yield_q_acre": p["predicted_yield_q_acre"],
            "total_yield_quintals": p["total_yield_quintals"],
            "support_price_rs_per_quintal": p["support_price_rs_per_quintal"],
            "final_revenue": p["expected_amount_rs"],
            "revenue_gain": rev_gain,
            "remaining_gap": rem_gap,
            "target_achieved": (p["expected_amount_rs"] >= target_revenue),
            "risk_score": p["risk_score"],
            "risk_level": p["risk_level"],
            "risk_delta": risk_diff,
            "p_success": p["p_success"],
            "feasibility": "High" if abs(risk_diff) < 15 else "Moderate"
        })

    # -------------------------------------------------------------
    # Category B: Climate & Water Adaptation Interventions
    # -------------------------------------------------------------
    # 1. Favorable Rainfall / Enhanced Moisture (+20% rainfall within historical norm)
    rain_plus_20 = round(base_rain * 1.20, 1)
    res_rain_plus = scenario_engine.simulate_scenario(
        current_plan, {"rainfall_mm": rain_plus_20}, target_revenue
    )
    p_rp = res_rain_plus["prediction"]
    rev_gain_rp = p_rp["expected_amount_rs"] - curr_rev
    candidate_evaluations.append({
        "id": "climate_favorable_rain",
        "name": f"Enhanced Moisture Management (+20% Rainfall Scenario)",
        "category": "Climate Adaptation",
        "category_key": "climate_scenario",
        "steps": [
            f"Leverage rainwater conservation or micro-catchment to simulate {rain_plus_20:.0f} mm annual moisture level.",
            f"Maintain {current_plan['crop']} with optimized drainage in {current_plan['soil_type']} soil."
        ],
        "modified_params": {"rainfall_mm": rain_plus_20},
        "predicted_yield_q_acre": p_rp["predicted_yield_q_acre"],
        "total_yield_quintals": p_rp["total_yield_quintals"],
        "support_price_rs_per_quintal": p_rp["support_price_rs_per_quintal"],
        "final_revenue": p_rp["expected_amount_rs"],
        "revenue_gain": rev_gain_rp,
        "remaining_gap": max(0, int(round(target_revenue - p_rp["expected_amount_rs"]))),
        "target_achieved": (p_rp["expected_amount_rs"] >= target_revenue),
        "risk_score": p_rp["risk_score"],
        "risk_level": p_rp["risk_level"],
        "risk_delta": round(p_rp["risk_score"] - curr_risk, 1),
        "p_success": p_rp["p_success"],
        "feasibility": "Moderate"
    })

    # -------------------------------------------------------------
    # Category C: Soil Suitability Interventions (Different Field Plot)
    # -------------------------------------------------------------
    for alt_soil in config.SUPPORTED_SOILS:
        if alt_soil == current_plan["soil_type"]:
            continue
        res_soil = scenario_engine.simulate_scenario(
            current_plan, {"soil_type": alt_soil}, target_revenue
        )
        p_s = res_soil["prediction"]
        rev_gain_s = p_s["expected_amount_rs"] - curr_rev
        candidate_evaluations.append({
            "id": f"soil_{alt_soil.lower().replace(' ', '_')}",
            "name": f"Plot Selection: Shift to {alt_soil} Soil Plot",
            "category": "Plot Adaptation",
            "category_key": "soil_scenario",
            "steps": [
                f"Allocate {current_plan['crop']} cultivation to a field plot characterized by {alt_soil} texture.",
                f"Calibrate tillage and seed rate for {alt_soil} moisture retention."
            ],
            "modified_params": {"soil_type": alt_soil},
            "predicted_yield_q_acre": p_s["predicted_yield_q_acre"],
            "total_yield_quintals": p_s["total_yield_quintals"],
            "support_price_rs_per_quintal": p_s["support_price_rs_per_quintal"],
            "final_revenue": p_s["expected_amount_rs"],
            "revenue_gain": rev_gain_s,
            "remaining_gap": max(0, int(round(target_revenue - p_s["expected_amount_rs"]))),
            "target_achieved": (p_s["expected_amount_rs"] >= target_revenue),
            "risk_score": p_s["risk_score"],
            "risk_level": p_s["risk_level"],
            "risk_delta": round(p_s["risk_score"] - curr_risk, 1),
            "p_success": p_s["p_success"],
            "feasibility": "Moderate"
        })

    # -------------------------------------------------------------
    # Category D: Combined Interventions (Crop Switch + Climate/Plot Optimization)
    # -------------------------------------------------------------
    # Find the top 3 highest yield crops to pair with favorable moisture
    crop_evals = [c for c in candidate_evaluations if c["category_key"] == "crop_change"]
    crop_evals.sort(key=lambda x: x["final_revenue"], reverse=True)
    top_crops_for_combo = [c["modified_params"]["crop"] for c in crop_evals[:2]]

    for c_crop in top_crops_for_combo:
        combo_mod = {
            "crop": c_crop,
            "rainfall_mm": rain_plus_20
        }
        res_combo = scenario_engine.simulate_scenario(current_plan, combo_mod, target_revenue)
        p_c = res_combo["prediction"]
        rev_gain_c = p_c["expected_amount_rs"] - curr_rev
        candidate_evaluations.append({
            "id": f"combo_{c_crop.lower().replace('/', '_')}_moisture",
            "name": f"Combined: Switch to {c_crop} + Water Conservation (+20% Moisture)",
            "category": "Integrated Strategy",
            "category_key": "combined_strategy",
            "steps": [
                f"Transition principal crop from {current_plan['crop']} to {c_crop}.",
                f"Employ on-farm moisture conservation to maintain ~{rain_plus_20:.0f} mm effective water supply.",
                f"Leverage institutional MSP/FRP support at ₹{p_c['support_price_rs_per_quintal']:,}/q."
            ],
            "modified_params": combo_mod,
            "predicted_yield_q_acre": p_c["predicted_yield_q_acre"],
            "total_yield_quintals": p_c["total_yield_quintals"],
            "support_price_rs_per_quintal": p_c["support_price_rs_per_quintal"],
            "final_revenue": p_c["expected_amount_rs"],
            "revenue_gain": rev_gain_c,
            "remaining_gap": max(0, int(round(target_revenue - p_c["expected_amount_rs"]))),
            "target_achieved": (p_c["expected_amount_rs"] >= target_revenue),
            "risk_score": p_c["risk_score"],
            "risk_level": p_c["risk_level"],
            "risk_delta": round(p_c["risk_score"] - curr_risk, 1),
            "p_success": p_c["p_success"],
            "feasibility": "High"
        })

    # Sort candidates by:
    # 1. Target achieved (True first)
    # 2. Smallest remaining gap
    # 3. Lowest risk score
    # 4. Highest revenue gain
    candidate_evaluations.sort(
        key=lambda x: (
            not x["target_achieved"],
            x["remaining_gap"],
            x["risk_score"],
            -x["revenue_gain"]
        )
    )

    # Select distinct, high-quality diverse paths (at most 5 paths showing clear alternatives)
    selected_paths = []
    seen_types = set()

    for cand in candidate_evaluations:
        # Include top achieving paths
        key = (cand["category_key"], cand.get("modified_params", {}).get("crop"))
        if key not in seen_types and len(selected_paths) < 5:
            seen_types.add(key)
            selected_paths.append(cand)

    # Determine recommended primary path
    recommended_path = selected_paths[0] if selected_paths else None

    return {
        "success": True,
        "current_crop": current_plan["crop"],
        "area_acres": float(current_plan["area_acres"]),
        "current_yield_q_acre": curr_yield,
        "current_revenue": curr_rev,
        "target_revenue": int(round(target_revenue)),
        "target_gap": target_gap,
        "surplus": surplus,
        "target_achieved": initially_achieved,
        "current_risk_score": curr_risk,
        "current_risk_level": curr_pred["risk_level"],
        "recommended_path": recommended_path,
        "paths": selected_paths
    }
