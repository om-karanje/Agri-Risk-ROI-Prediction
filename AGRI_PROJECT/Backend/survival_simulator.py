"""
AgriSampada - Farm Survival Simulator Engine
Stress-tests a selected farm plan across automated climate and environmental stress scenarios.
Computes Scenario-Based Financial Resilience, stress-tolerance break-even thresholds,
and scenario impact metrics using the shared scenario prediction pipeline.
"""

import config
import predictor
import scenario_engine


def evaluate_survival_scenarios(farm_plan, target_revenue):
    """
    Execute standardized stress scenarios against the farm plan.
    Calculates scenario-based financial resilience and break-even tolerance limits.
    """
    is_valid, err = scenario_engine.validate_farm_plan(farm_plan)
    if not is_valid:
        raise ValueError(err)

    try:
        target_rev = float(target_revenue)
        if target_rev <= 0 or not (target_rev < float("inf")):
            raise ValueError("Target revenue must be a positive finite amount.")
    except (ValueError, TypeError):
        raise ValueError("Target revenue must be a valid positive number.")

    state = farm_plan["state"]
    district = farm_plan["district"]
    crop = farm_plan["crop"]
    soil = farm_plan["soil_type"]
    area = float(farm_plan["area_acres"])

    # Baseline climate values
    climate_defaults = predictor.get_district_climate_defaults(state, district)
    base_rain = float(farm_plan.get("rainfall_mm") or climate_defaults["annual_rainfall_mm"])
    base_temp = float(farm_plan.get("temperature_c") or climate_defaults["annual_mean_temp_c"])

    # Baseline Prediction
    baseline_res = scenario_engine.simulate_scenario(farm_plan, {}, target_rev)
    base_pred = baseline_res["prediction"]
    support_price = base_pred["support_price_rs_per_quintal"]

    # Define standard stress scenarios grounded in dataset variance
    # Annual rainfall: 25th percentile ~1730 mm, 50th ~2210 mm, 75th ~2940 mm
    # Mean temp: 24.6°C to 28.8°C
    rain_drought = round(max(300.0, base_rain * 0.65), 1)     # -35% drought
    rain_excess = round(min(8000.0, base_rain * 1.35), 1)     # +35% excess monsoon
    rain_dry_combo = round(max(300.0, base_rain * 0.70), 1)   # -30%
    rain_extreme_flood = round(min(8500.0, base_rain * 1.45), 1) # +45%

    temp_heat = round(min(45.0, base_temp + 2.5), 1)          # +2.5°C heat stress
    temp_cool = round(max(10.0, base_temp - 2.5), 1)          # -2.5°C cool/cloudy stress
    temp_extreme_heat = round(min(48.0, base_temp + 3.5), 1)  # +3.5°C severe heat wave

    scenario_definitions = [
        {
            "id": "scenario_normal",
            "name": "Normal Baseline Season",
            "category": "Baseline",
            "icon": "sun",
            "description": f"Standard historical meteorological conditions for {district}.",
            "modifications": {
                "rainfall_mm": base_rain,
                "temperature_c": base_temp
            },
            "condition_summary": f"Rainfall: {base_rain:.0f} mm, Temp: {base_temp:.1f}°C"
        },
        {
            "id": "scenario_rainfall_stress",
            "name": "Rainfall Deficit / Drought Stress",
            "category": "Precipitation Deficit",
            "icon": "cloud-rain",
            "description": f"35% monsoon precipitation deficit simulating seasonal drought.",
            "modifications": {
                "rainfall_mm": rain_drought,
                "temperature_c": base_temp
            },
            "condition_summary": f"Rainfall: {rain_drought:.0f} mm (-35%), Temp: {base_temp:.1f}°C"
        },
        {
            "id": "scenario_excess_rainfall",
            "name": "Excess Rainfall / Waterlogging",
            "category": "Precipitation Excess",
            "icon": "cloud-lightning",
            "description": f"35% rainfall surge creating moisture saturation and waterlogging risk.",
            "modifications": {
                "rainfall_mm": rain_excess,
                "temperature_c": base_temp
            },
            "condition_summary": f"Rainfall: {rain_excess:.0f} mm (+35%), Temp: {base_temp:.1f}°C"
        },
        {
            "id": "scenario_heat_stress",
            "name": "Temperature Heat Stress",
            "category": "Thermal Stress",
            "icon": "thermometer",
            "description": f"+2.5°C elevated temperature anomaly accelerating crop evapotranspiration.",
            "modifications": {
                "rainfall_mm": base_rain,
                "temperature_c": temp_heat
            },
            "condition_summary": f"Rainfall: {base_rain:.0f} mm, Temp: {temp_heat:.1f}°C (+2.5°C)"
        },
        {
            "id": "scenario_cool_spell",
            "name": "Cool Season / Radiation Deficit",
            "category": "Thermal Drop",
            "icon": "wind",
            "description": f"-2.5°C lower ambient temperature representing prolonged overcast conditions.",
            "modifications": {
                "rainfall_mm": base_rain,
                "temperature_c": temp_cool
            },
            "condition_summary": f"Rainfall: {base_rain:.0f} mm, Temp: {temp_cool:.1f}°C (-2.5°C)"
        },
        {
            "id": "scenario_combined_stress",
            "name": "Combined Climate Stress (Drought + Heat)",
            "category": "Multi-Variable Stress",
            "icon": "alert-triangle",
            "description": f"Simultaneous 30% precipitation shortfall combined with +2.5°C heat anomaly.",
            "modifications": {
                "rainfall_mm": rain_dry_combo,
                "temperature_c": temp_heat
            },
            "condition_summary": f"Rainfall: {rain_dry_combo:.0f} mm (-30%), Temp: {temp_heat:.1f}°C (+2.5°C)"
        },
        {
            "id": "scenario_extreme_surge",
            "name": "Severe Flood & Heat Surge",
            "category": "Compound Extreme",
            "icon": "zap",
            "description": f"Compound severe weather: +45% extreme torrential rainfall and +3.5°C heat.",
            "modifications": {
                "rainfall_mm": rain_extreme_flood,
                "temperature_c": temp_extreme_heat
            },
            "condition_summary": f"Rainfall: {rain_extreme_flood:.0f} mm (+45%), Temp: {temp_extreme_heat:.1f}°C (+3.5°C)"
        }
    ]

    scenario_results = []
    success_count = 0
    revenues = []

    for s_def in scenario_definitions:
        try:
            res = scenario_engine.simulate_scenario(
                farm_plan, s_def["modifications"], target_rev
            )
            p = res["prediction"]
            is_achieved = res["target_achieved"]
            if is_achieved:
                success_count += 1
            revenues.append(p["expected_amount_rs"])

            # Deltas vs baseline
            diff_rev = p["expected_amount_rs"] - base_pred["expected_amount_rs"]
            diff_yield = round(p["predicted_yield_q_acre"] - base_pred["predicted_yield_q_acre"], 2)
            diff_risk = round(p["risk_score"] - base_pred["risk_score"], 1)

            scenario_results.append({
                "id": s_def["id"],
                "name": s_def["name"],
                "category": s_def["category"],
                "icon": s_def["icon"],
                "description": s_def["description"],
                "condition_summary": s_def["condition_summary"],
                "modified_variables": s_def["modifications"],
                "baseline_variables": {
                    "rainfall_mm": base_rain,
                    "temperature_c": base_temp
                },
                "predicted_yield_q_acre": p["predicted_yield_q_acre"],
                "predicted_yield_kg_ha": p["predicted_yield_kg_ha"],
                "total_yield_quintals": p["total_yield_quintals"],
                "expected_revenue": p["expected_amount_rs"],
                "diff_revenue_rs": diff_rev,
                "diff_yield_q_acre": diff_yield,
                "diff_risk_score": diff_risk,
                "risk_score": p["risk_score"],
                "risk_level": p["risk_level"],
                "p_success": p["p_success"],
                "target_achieved": is_achieved,
                "target_gap": res["target_gap"],
                "surplus": res["surplus"]
            })
        except Exception as e:
            print(f"Warning: Scenario {s_def['id']} simulation note: {e}")
            scenario_results.append({
                "id": s_def["id"],
                "name": s_def["name"],
                "category": s_def["category"],
                "icon": s_def["icon"],
                "description": s_def["description"],
                "condition_summary": s_def["condition_summary"],
                "error": str(e),
                "target_achieved": False
            })

    total_tested = len(scenario_results)
    resilience_score = round((success_count / max(1, total_tested)) * 100, 1)

    if resilience_score >= 70.0:
        resilience_tier = "STRONG"
        resilience_desc = "High survival resilience across major climate stress scenarios."
    elif resilience_score >= 40.0:
        resilience_tier = "MODERATE"
        resilience_desc = "Moderate resilience; vulnerable to specific compounding climate hazards."
    else:
        resilience_tier = "VULNERABLE"
        resilience_desc = "High vulnerability; revenue target is missed under most stress anomalies."

    best_case = max(revenues) if revenues else 0
    worst_case = min(revenues) if revenues else 0
    avg_revenue = round(sum(revenues) / max(1, len(revenues))) if revenues else 0
    rev_range = best_case - worst_case

    # -------------------------------------------------------------
    # Break-Even & Tolerance Limit Analysis
    # -------------------------------------------------------------
    # 1. Minimum yield required to cover target revenue at MSP rate
    min_required_yield_q_acre = round(target_rev / max(1.0, area * support_price), 2)
    min_required_yield_kg_ha = round(min_required_yield_q_acre * 247.105, 1)

    # 2. Search rainfall tolerance threshold: test rainfall reduction steps
    # Find boundary rainfall below which target revenue fails
    rain_threshold = None
    if base_pred["expected_amount_rs"] >= target_rev:
        # Step rainfall downward in 10% steps to find tipping point
        for step in [0.9, 0.8, 0.7, 0.6, 0.5, 0.4]:
            test_rain = base_rain * step
            try:
                res_test = scenario_engine.simulate_scenario(
                    farm_plan, {"rainfall_mm": test_rain}, target_rev
                )
                if not res_test["target_achieved"]:
                    rain_threshold = round(test_rain)
                    break
            except Exception:
                pass

    # 3. Search temperature tolerance threshold: test temp increase steps
    temp_threshold = None
    if base_pred["expected_amount_rs"] >= target_rev:
        for t_step in [1.5, 2.5, 3.5, 4.5]:
            test_temp = base_temp + t_step
            try:
                res_test = scenario_engine.simulate_scenario(
                    farm_plan, {"temperature_c": test_temp}, target_rev
                )
                if not res_test["target_achieved"]:
                    temp_threshold = round(test_temp, 1)
                    break
            except Exception:
                pass

    tolerance_analysis = {
        "min_required_yield_q_acre": min_required_yield_q_acre,
        "min_required_yield_kg_ha": min_required_yield_kg_ha,
        "support_price_rs_per_quintal": support_price,
        "rainfall_stress_threshold_mm": rain_threshold,
        "rainfall_tolerance_statement": (
            f"Under current model scenarios, the target is no longer achieved below approximately {rain_threshold} mm annual rainfall."
            if rain_threshold else "Target remains resilient across moderate rainfall variations."
        ),
        "temperature_stress_threshold_c": temp_threshold,
        "temperature_tolerance_statement": (
            f"Under current model scenarios, the target is no longer achieved above approximately {temp_threshold}°C mean temperature."
            if temp_threshold else "Target remains resilient across moderate temperature variations."
        )
    }

    return {
        "success": True,
        "crop": crop,
        "area_acres": area,
        "target_revenue": int(round(target_rev)),
        "baseline_revenue": base_pred["expected_amount_rs"],
        "baseline_yield_q_acre": base_pred["predicted_yield_q_acre"],
        "baseline_risk_score": base_pred["risk_score"],
        "baseline_risk_level": base_pred["risk_level"],
        "financial_resilience": {
            "label": "Scenario-Based Financial Resilience",
            "score": resilience_score,
            "tier": resilience_tier,
            "description": resilience_desc,
            "scenarios_passed": success_count,
            "scenarios_failed": total_tested - success_count,
            "total_scenarios_tested": total_tested
        },
        "revenue_summary": {
            "best_case_revenue": best_case,
            "worst_case_revenue": worst_case,
            "average_revenue": avg_revenue,
            "revenue_range": rev_range
        },
        "tolerance_analysis": tolerance_analysis,
        "scenarios": scenario_results
    }
