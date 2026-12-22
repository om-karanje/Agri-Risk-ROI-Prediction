"""
AgriSampada - Shared Scenario Engine
Provides centralized scenario creation, validation, simulation, and inference
reused across What-If Simulation, Target Achievement Path, and Farm Survival Simulator.
Guarantees identical feature preprocessing and zero code duplication.
"""

import copy
import config
import predictor


def validate_farm_plan(plan):
    """
    Validate that a farm plan dictionary contains the minimum required valid fields.
    Returns (is_valid, error_message).
    """
    if not isinstance(plan, dict):
        return False, "Farm plan must be a valid JSON object."

    state = plan.get("state")
    district = plan.get("district")
    crop = plan.get("crop")
    soil_type = plan.get("soil_type")
    area_acres = plan.get("area_acres")

    if not state or not isinstance(state, str) or not state.strip():
        return False, "Valid 'state' is required."
    if not district or not isinstance(district, str) or not district.strip():
        return False, "Valid 'district' is required."
    if not crop or not isinstance(crop, str) or crop.strip() not in config.SUPPORTED_CROPS:
        return False, f"Valid 'crop' is required. Supported crops: {', '.join(config.SUPPORTED_CROPS)}"
    if not soil_type or not isinstance(soil_type, str) or soil_type.strip() not in config.SUPPORTED_SOILS:
        return False, f"Valid 'soil_type' is required. Supported soils: {', '.join(config.SUPPORTED_SOILS)}"

    try:
        area_float = float(area_acres)
        if area_float <= 0 or not (area_float < float("inf")):
            return False, "Farm area (area_acres) must be a positive finite number."
    except (ValueError, TypeError):
        return False, "Farm area (area_acres) must be a valid positive number."

    return True, None


def extract_weather_overrides(plan):
    """
    Extract rainfall_mm and temperature_c overrides if specified in the plan.
    """
    weather = {}
    if "rainfall_mm" in plan and plan["rainfall_mm"] is not None:
        try:
            r = float(plan["rainfall_mm"])
            if r >= 0 and r < float("inf"):
                weather["annual_rainfall_mm"] = r
                weather["monsoon_rainfall_mm"] = r * 0.75
        except (ValueError, TypeError):
            pass

    if "temperature_c" in plan and plan["temperature_c"] is not None:
        try:
            t = float(plan["temperature_c"])
            if -10.0 <= t <= 60.0:
                weather["annual_mean_temp_c"] = t
                weather["monsoon_mean_temp_c"] = t + 1.0
        except (ValueError, TypeError):
            pass

    return weather if weather else None


def execute_plan_prediction(plan, weather_overrides=None):
    """
    Execute model inference for a farm plan using the single-crop prediction pipeline.
    Reuses existing preprocessors, scalers, encoders, and model artifacts.
    """
    is_valid, err = validate_farm_plan(plan)
    if not is_valid:
        raise ValueError(err)

    # Use explicitly passed overrides or extract from plan
    overrides = weather_overrides or extract_weather_overrides(plan)

    prediction = predictor.predict_single_crop(
        state=plan["state"].strip(),
        district=plan["district"].strip(),
        crop=plan["crop"].strip(),
        soil_type=plan["soil_type"].strip(),
        area_acres=float(plan["area_acres"]),
        weather_overrides=overrides
    )
    return prediction


def create_modified_plan(base_plan, modifications):
    """
    Create a deep-copied plan with modifications applied.
    """
    new_plan = copy.deepcopy(base_plan)
    for k, v in modifications.items():
        new_plan[k] = v
    return new_plan


def simulate_scenario(base_plan, modifications, target_revenue=None):
    """
    Run a scenario variation against a base plan.
    Returns structured results including delta calculations and target attainment.
    """
    modified_plan = create_modified_plan(base_plan, modifications)
    pred = execute_plan_prediction(modified_plan)

    result = {
        "plan": modified_plan,
        "prediction": pred,
        "predicted_yield_q_acre": pred["predicted_yield_q_acre"],
        "predicted_yield_kg_ha": pred["predicted_yield_kg_ha"],
        "total_yield_quintals": pred["total_yield_quintals"],
        "expected_revenue_rs": pred["expected_amount_rs"],
        "risk_adjusted_amount_rs": pred["risk_adjusted_amount_rs"],
        "risk_score": pred["risk_score"],
        "risk_level": pred["risk_level"],
        "p_success": pred["p_success"],
        "p_risk": pred["p_risk"],
        "support_price_rs_per_quintal": pred["support_price_rs_per_quintal"]
    }

    if target_revenue is not None and target_revenue > 0:
        gap = max(0, target_revenue - pred["expected_amount_rs"])
        surplus = max(0, pred["expected_amount_rs"] - target_revenue)
        result["target_revenue"] = target_revenue
        result["target_gap"] = gap
        result["surplus"] = surplus
        result["target_achieved"] = (pred["expected_amount_rs"] >= target_revenue)

    return result
