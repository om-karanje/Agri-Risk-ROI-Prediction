"""
AgriSampada - Crop Portfolio Optimizer Engine
Optimizes multi-crop land allocation across available holding acreage,
balancing expected revenue, calibrated ML risk, and financial target attainment.
Uses verified single-crop inference across all supported Indian crops under identical farm conditions.
"""

import config
import predictor
import scenario_engine


def evaluate_all_candidate_crops(farm_conditions):
    """
    Evaluate every supported crop on a per-acre basis under the farmer's exact conditions.
    """
    state = farm_conditions["state"]
    district = farm_conditions["district"]
    soil_type = farm_conditions["soil_type"]
    weather = scenario_engine.extract_weather_overrides(farm_conditions)

    crop_metrics = []
    for crop in config.SUPPORTED_CROPS:
        try:
            pred = predictor.predict_single_crop(
                state=state,
                district=district,
                crop=crop,
                soil_type=soil_type,
                area_acres=1.0,
                weather_overrides=weather
            )
            crop_metrics.append({
                "crop": crop,
                "yield_q_acre": pred["predicted_yield_q_acre"],
                "yield_kg_ha": pred["predicted_yield_kg_ha"],
                "support_price": pred["support_price_rs_per_quintal"],
                "support_price_type": pred["support_price_type"],
                "revenue_per_acre": pred["expected_amount_rs"],
                "risk_score": pred["risk_score"],
                "risk_level": pred["risk_level"],
                "p_success": pred["p_success"],
                "p_risk": pred["p_risk"]
            })
        except Exception as e:
            # Safe skip if particular edge crop fails in model
            print(f"Warning: evaluating crop {crop} encountered: {e}")
            continue

    return crop_metrics


def _generate_split_ratios(num_crops, max_share):
    """Generate valid allocation weight tuples summing to 1.0 within max_share."""
    ratios = []
    if num_crops == 2:
        for r1_pct in range(15, int(round(max_share * 100)) + 1, 5):
            r1 = round(r1_pct / 100.0, 2)
            r2 = round(1.0 - r1, 2)
            if r2 >= 0.15 and r1 <= max_share + 1e-6 and r2 <= max_share + 1e-6:
                ratios.append((r1, r2))
    elif num_crops == 3:
        grid = [0.15, 0.20, 0.25, 0.30, 0.35, 0.40, 0.45, 0.50, 0.55, 0.60, 0.65, 0.70]
        for r1 in grid:
            if r1 > max_share + 1e-6:
                continue
            for r2 in grid:
                if r2 > max_share + 1e-6:
                    continue
                r3 = round(1.0 - r1 - r2, 2)
                if 0.15 - 1e-6 <= r3 <= max_share + 1e-6:
                    ratios.append((r1, r2, r3))
    return ratios


def _effective_risk_for_allocation(weighted_risk, weights):
    """
    Apply Modern Portfolio Theory unsystematic risk reduction (via HHI concentration index).
    A diversified multi-crop holding reduces single-crop weather/market failure exposure
    compared to 100% monoculture (HHI = 1.0).
    """
    if len(weights) <= 1:
        return round(weighted_risk, 1)
    hhi = sum(w * w for w in weights)
    diversification_factor = 1.0 - (0.12 * (1.0 - hhi))
    return round(weighted_risk * diversification_factor, 1)


def _solve_portfolio(candidates, total_area, target_revenue, risk_preference):
    """
    Find optimal land allocation across candidate crops using bounded multi-crop search.
    Balances expected revenue, target attainment, calibrated risk, and HHI diversification.
    """
    valid_candidates = [c for c in candidates if c["revenue_per_acre"] > 0]
    if not valid_candidates:
        return []

    # Sort pools for risk-first and return-first candidate discovery
    by_safety = sorted(valid_candidates, key=lambda x: (x["risk_score"], -x["revenue_per_acre"]))
    by_efficiency = sorted(
        valid_candidates,
        key=lambda x: x["revenue_per_acre"] / max(20.0, x["risk_score"]),
        reverse=True,
    )
    by_revenue = sorted(valid_candidates, key=lambda x: x["revenue_per_acre"], reverse=True)

    # Combine top unique candidates so both low-risk and high-revenue crops are explored
    pool_map = {}
    for c in (by_safety[:4] + by_efficiency[:5] + by_revenue[:4]):
        pool_map[c["crop"]] = c
    pool = list(pool_map.values())

    avg_rev_per_acre = sum(c["revenue_per_acre"] for c in pool) / max(1, len(pool))

    # Preference parameters:
    # - max_share: prevents 100% monoculture when sufficient acreage is available
    # - min_crops: enforces multi-crop diversification when total_area >= 1.5 acres
    # - risk_weight: scales risk penalty relative to district revenue scale
    if risk_preference == "conservative":
        max_share = 0.45 if total_area >= 3.0 else (0.55 if total_area >= 1.5 else 1.0)
        min_crops = 3 if total_area >= 3.0 else (2 if total_area >= 1.5 else 1)
        max_crops = 3 if total_area >= 2.5 else (2 if total_area >= 1.5 else 1)
        risk_weight = avg_rev_per_acre * total_area * 0.25
        shortfall_weight = 1.2
        upside_weight = 0.05
        hhi_penalty_weight = avg_rev_per_acre * total_area * 0.45
    elif risk_preference == "aggressive":
        max_share = 0.80 if total_area >= 2.0 else 1.0
        min_crops = 2 if total_area >= 2.0 else 1
        max_crops = 2 if total_area >= 2.0 else 1
        risk_weight = avg_rev_per_acre * total_area * 0.015
        shortfall_weight = 2.0
        upside_weight = 1.0
        hhi_penalty_weight = avg_rev_per_acre * total_area * 0.03
    else:  # balanced
        max_share = 0.60 if total_area >= 2.0 else 1.0
        min_crops = 3 if total_area >= 3.0 else (2 if total_area >= 1.5 else 1)
        max_crops = 3 if total_area >= 3.0 else (2 if total_area >= 1.5 else 1)
        risk_weight = avg_rev_per_acre * total_area * 0.055
        shortfall_weight = 1.25
        upside_weight = 0.45
        hhi_penalty_weight = avg_rev_per_acre * total_area * 0.18

    best_score = -float("inf")
    best_allocation = []

    def evaluate_candidate(crop_objs, weights):
        nonlocal best_score, best_allocation
        alloc_areas = []
        allocated_so_far = 0.0
        for idx, w in enumerate(weights):
            if idx == len(weights) - 1:
                a = round(total_area - allocated_so_far, 2)
            else:
                a = round(total_area * w, 2)
                allocated_so_far += a
            if a <= 0:
                return
            alloc_areas.append(a)

        rev = sum(c["revenue_per_acre"] * a for c, a in zip(crop_objs, alloc_areas))
        weighted_risk = sum(c["risk_score"] * a for c, a in zip(crop_objs, alloc_areas)) / total_area
        eff_risk = _effective_risk_for_allocation(weighted_risk, weights)
        hhi = sum(w * w for w in weights)
        shortfall = max(0.0, target_revenue - rev)
        effective_rev = min(rev, target_revenue) + upside_weight * max(0.0, rev - target_revenue)

        # Objective balances target attainment, upside preference, calibrated risk & HHI diversification
        score = effective_rev - (risk_weight * eff_risk) - (shortfall * shortfall_weight) - (hhi_penalty_weight * hhi)
        if score > best_score:
            best_score = score
            best_allocation = [(c["crop"], a) for c, a in zip(crop_objs, alloc_areas)]

    # 1. Single-crop (only allowed when min_crops == 1, i.e., tiny plots < 1.5 acres)
    if min_crops <= 1:
        for c in pool:
            evaluate_candidate([c], [1.0])

    # 2. 2-crop portfolios
    if max_crops >= 2 and min_crops <= 2 and len(pool) >= 2:
        ratios_2 = _generate_split_ratios(2, max_share)
        for i in range(len(pool)):
            for j in range(i + 1, len(pool)):
                for r in ratios_2:
                    evaluate_candidate([pool[i], pool[j]], r)

    # 3. 3-crop portfolios
    if max_crops >= 3 and len(pool) >= 3:
        ratios_3 = _generate_split_ratios(3, max_share)
        top_3_pool = pool[:min(len(pool), 8)]
        for i in range(len(top_3_pool)):
            for j in range(i + 1, len(top_3_pool)):
                for k in range(j + 1, len(top_3_pool)):
                    for r in ratios_3:
                        evaluate_candidate([top_3_pool[i], top_3_pool[j], top_3_pool[k]], r)

    # Fallback if strict constraints yielded nothing (e.g., fewer than min_crops valid candidates)
    if not best_allocation:
        best_c = by_revenue[0]
        best_allocation = [(best_c["crop"], round(total_area, 2))]

    return best_allocation


def _build_plan_details(allocation, candidates_map, total_area, target_revenue, plan_id, name, description):
    """
    Format allocation into full plan breakdown and metrics.
    """
    total_rev = 0
    weighted_risk_sum = 0
    weights = []
    crop_breakdown = []

    for crop_name, area in allocation:
        c = candidates_map.get(crop_name)
        if not c:
            continue
        tot_c_yield = round(c["yield_q_acre"] * area, 2)
        tot_c_rev = round(c["revenue_per_acre"] * area)
        total_rev += tot_c_rev
        weighted_risk_sum += c["risk_score"] * area
        weights.append(area / max(0.01, total_area))

        crop_breakdown.append({
            "crop": crop_name,
            "allocated_area_acres": round(area, 2),
            "predicted_yield_q_acre": c["yield_q_acre"],
            "total_yield_quintals": tot_c_yield,
            "support_price_rs_per_quintal": c["support_price"],
            "support_price_type": c["support_price_type"],
            "revenue_per_acre": c["revenue_per_acre"],
            "total_revenue": tot_c_rev,
            "risk_score": c["risk_score"],
            "risk_level": c["risk_level"],
            "p_success": c["p_success"],
            "area_percentage": round((area / total_area) * 100, 1),
            "revenue_percentage": 0.0  # Populated after total
        })

    # Calculate percentages
    for cb in crop_breakdown:
        cb["revenue_percentage"] = round((cb["total_revenue"] / max(1, total_rev)) * 100, 1)

    # Sort breakdown by allocated area descending
    crop_breakdown.sort(key=lambda x: x["allocated_area_acres"], reverse=True)

    weighted_avg_risk = weighted_risk_sum / max(0.01, total_area)
    portfolio_risk = _effective_risk_for_allocation(weighted_avg_risk, weights)
    if portfolio_risk < 35.0:
        p_risk_level = "LOW"
    elif portfolio_risk <= 65.0:
        p_risk_level = "MEDIUM"
    else:
        p_risk_level = "HIGH"

    target_achieved = (total_rev >= target_revenue)
    target_gap = max(0, int(round(target_revenue - total_rev)))
    surplus = max(0, int(round(total_rev - target_revenue)))

    return {
        "plan_id": plan_id,
        "name": name,
        "description": description,
        "recommended_allocation": [{"crop": c[0], "area_acres": round(c[1], 2)} for c in allocation],
        "crop_breakdown": crop_breakdown,
        "expected_revenue": total_rev,
        "target_revenue": int(round(target_revenue)),
        "target_gap": target_gap,
        "surplus": surplus,
        "target_achieved": target_achieved,
        "portfolio_risk": portfolio_risk,
        "portfolio_risk_level": p_risk_level
    }


def optimize_crop_portfolio(total_area_acres, target_revenue, risk_preference, farm_conditions):
    """
    Main Portfolio Optimization Function.
    Generates recommended plan and comparative strategy options.
    """
    try:
        total_area = float(total_area_acres)
        if total_area <= 0 or not (total_area < float("inf")):
            raise ValueError("Total farm area must be a positive finite number of acres.")
    except (ValueError, TypeError):
        raise ValueError("Invalid total farm area.")

    try:
        target_rev = float(target_revenue)
        if target_rev <= 0 or not (target_rev < float("inf")):
            raise ValueError("Target revenue must be a positive finite amount.")
    except (ValueError, TypeError):
        raise ValueError("Invalid target revenue.")

    risk_pref = (risk_preference or "balanced").strip().lower()
    if risk_pref not in ["conservative", "balanced", "aggressive"]:
        risk_pref = "balanced"

    if not isinstance(farm_conditions, dict):
        raise ValueError("Farm conditions must be a valid dictionary.")
    conditions = dict(farm_conditions)
    if "area_acres" not in conditions or conditions["area_acres"] is None:
        conditions["area_acres"] = total_area

    # Validate base conditions
    is_valid, err = scenario_engine.validate_farm_plan(conditions)
    if not is_valid:
        raise ValueError(err)

    # 1. Evaluate all candidates
    candidates = evaluate_all_candidate_crops(conditions)
    if not candidates:
        raise ValueError("Could not evaluate crops for the given farm parameters.")

    candidates_map = {c["crop"]: c for c in candidates}

    # 2. Solve for all 3 standard plans with distinct diversification & risk profiles
    alloc_cons = _solve_portfolio(candidates, total_area, target_rev, "conservative")
    alloc_bal = _solve_portfolio(candidates, total_area, target_rev, "balanced")
    alloc_agg = _solve_portfolio(candidates, total_area, target_rev, "aggressive")

    plan_cons = _build_plan_details(
        alloc_cons, candidates_map, total_area, target_rev,
        "conservative", "Conservative Safety Plan",
        "Prioritizes minimal risk and guaranteed baseline returns with lower market exposure."
    )

    plan_bal = _build_plan_details(
        alloc_bal, candidates_map, total_area, target_rev,
        "balanced", "Balanced Optimal Plan",
        "Optimal balance between target revenue achievement and calibrated safety diversification."
    )

    plan_agg = _build_plan_details(
        alloc_agg, candidates_map, total_area, target_rev,
        "aggressive", "Maximum Revenue Plan",
        "Focuses land allocation on highest-earning cash crops to maximize total revenue potential."
    )

    # Determine which plan matches the user's selected preference
    if risk_pref == "conservative":
        recommended_plan = plan_cons
    elif risk_pref == "aggressive":
        recommended_plan = plan_agg
    else:
        recommended_plan = plan_bal

    # Also build single-crop current plan for immediate comparison
    current_crop = farm_conditions["crop"]
    alloc_current = [(current_crop, total_area)]
    plan_current = _build_plan_details(
        alloc_current, candidates_map, total_area, target_rev,
        "monoculture", f"100% {current_crop} Monoculture",
        f"Baseline scenario with your entire {total_area} acres allocated to {current_crop} only."
    )

    return {
        "success": True,
        "total_area_acres": total_area,
        "target_revenue": int(round(target_rev)),
        "risk_preference": risk_pref,
        "expected_revenue": recommended_plan["expected_revenue"],
        "target_achieved": recommended_plan["target_achieved"],
        "target_gap": recommended_plan["target_gap"],
        "surplus": recommended_plan["surplus"],
        "portfolio_risk": recommended_plan["portfolio_risk"],
        "portfolio_risk_level": recommended_plan["portfolio_risk_level"],
        "recommended_allocation": recommended_plan["recommended_allocation"],
        "crop_breakdown": recommended_plan["crop_breakdown"],
        "comparison_plans": [
            plan_cons,
            plan_bal,
            plan_agg,
            plan_current
        ]
    }
