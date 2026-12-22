"""
AgriSampada - Flask Application & REST API Service
Serves static frontend, user authentication, ML predictions, SHAP explanations,
crop recommendations, plan simulator, and history tracking.
"""

import os
import sys

# Ensure Backend is in python path
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from flask import Flask, request, jsonify, session, send_from_directory, redirect
import config
import auth
import predictor
import scenario_engine
import target_path
import portfolio_optimizer
import survival_simulator

if not config.SECRET_KEY:
    raise RuntimeError("Set the SECRET_KEY environment variable before starting the app.")

app = Flask(
    __name__,
    static_folder=config.FRONTEND_DIR,
    static_url_path=""
)
app.secret_key = config.SECRET_KEY
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"


def _is_authenticated():
    """Verify active user session."""
    user_id = session.get("user_id")
    if not user_id:
        return False
    return auth.get_user_by_id(user_id) is not None


def _serve_protected_page(filename):
    """Serve an HTML page only when authenticated; otherwise redirect to /login."""
    if not _is_authenticated():
        session.pop("user_id", None)
        return redirect("/login")
    return send_from_directory(config.FRONTEND_DIR, filename)


# -------------------------------------------------------------
# Static & Multi-Page Frontend Routes
# -------------------------------------------------------------
@app.route("/")
def serve_root():
    """Redirect unauthenticated visitors to login; serve Dashboard when authenticated."""
    if not _is_authenticated():
        session.pop("user_id", None)
        return redirect("/login")
    return send_from_directory(config.FRONTEND_DIR, "index.html")


@app.route("/login")
@app.route("/login.html")
def serve_login():
    """Serve dedicated Login / Register page (redirect to /dashboard if already logged in)."""
    if _is_authenticated():
        return redirect("/dashboard")
    return send_from_directory(config.FRONTEND_DIR, "login.html")


@app.route("/dashboard")
@app.route("/index.html")
def serve_dashboard():
    return _serve_protected_page("index.html")


@app.route("/simulator")
@app.route("/simulator.html")
def serve_simulator():
    return _serve_protected_page("simulator.html")


@app.route("/target-path")
@app.route("/target-path.html")
def serve_target_path():
    return _serve_protected_page("target-path.html")


@app.route("/portfolio")
@app.route("/portfolio.html")
def serve_portfolio():
    return _serve_protected_page("portfolio.html")


@app.route("/survival")
@app.route("/survival.html")
def serve_survival():
    return _serve_protected_page("survival.html")


@app.route("/strategy")
@app.route("/strategy.html")
def serve_strategy():
    return _serve_protected_page("strategy.html")


@app.route("/history")
@app.route("/history.html")
def serve_history():
    return _serve_protected_page("history.html")


@app.route("/audit")
@app.route("/audit.html")
def serve_audit():
    return _serve_protected_page("audit.html")


@app.route("/css/<path:filename>")
def serve_css(filename):
    return send_from_directory(os.path.join(config.FRONTEND_DIR, "css"), filename)


@app.route("/js/<path:filename>")
def serve_js(filename):
    return send_from_directory(os.path.join(config.FRONTEND_DIR, "js"), filename)


# -------------------------------------------------------------
# Authentication Endpoints
# -------------------------------------------------------------
@app.route("/api/auth/register", methods=["POST"])
def api_register():
    data = request.get_json() or {}
    name = data.get("name", "")
    phone_or_email = data.get("phone_or_email", "")
    password = data.get("password", "")
    state = data.get("state", "")
    district = data.get("district", "")

    result = auth.register_user(name, phone_or_email, password, state, district)
    if result["success"]:
        session["user_id"] = result["user"]["id"]
        return jsonify(result), 201
    return jsonify(result), 400


@app.route("/api/auth/login", methods=["POST"])
def api_login():
    data = request.get_json() or {}
    phone_or_email = data.get("phone_or_email", "")
    password = data.get("password", "")

    result = auth.authenticate_user(phone_or_email, password)
    if result["success"]:
        session["user_id"] = result["user"]["id"]
        return jsonify(result), 200
    return jsonify(result), 401


@app.route("/api/auth/logout", methods=["POST"])
def api_logout():
    session.pop("user_id", None)
    return jsonify({"success": True, "message": "Logged out successfully"}), 200


@app.route("/api/auth/me", methods=["GET"])
def api_current_user():
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"authenticated": False, "user": None}), 200
    user = auth.get_user_by_id(user_id)
    if user:
        return jsonify({"authenticated": True, "user": user}), 200
    session.pop("user_id", None)
    return jsonify({"authenticated": False, "user": None}), 200


# -------------------------------------------------------------
# Metadata & Options Endpoints
# -------------------------------------------------------------
@app.route("/api/meta/options", methods=["GET"])
def api_options():
    options = predictor.get_options()
    return jsonify(options), 200


@app.route("/api/meta/climate-defaults", methods=["GET"])
def api_climate_defaults():
    state = request.args.get("state", "")
    district = request.args.get("district", "")
    defaults = predictor.get_district_climate_defaults(state, district)
    return jsonify(defaults), 200


# -------------------------------------------------------------
# Prediction & Inference Endpoints
# -------------------------------------------------------------
@app.route("/api/predict", methods=["POST"])
def api_predict():
    data = request.get_json() or {}
    state = data.get("state")
    district = data.get("district")
    crop = data.get("crop")
    soil_type = data.get("soil_type")
    area_acres = data.get("area_acres")

    if not state or not district or not crop or not soil_type or area_acres is None:
        return jsonify({"success": False, "error": "Missing required farm input parameters"}), 400

    try:
        area_acres = float(area_acres)
        if area_acres <= 0 or not (area_acres < float("inf")):
            return jsonify({"success": False, "error": "Area must be greater than 0"}), 400
    except (ValueError, TypeError):
        return jsonify({"success": False, "error": "Invalid area value"}), 400

    weather_overrides = None
    if "rainfall_mm" in data or "temperature_c" in data:
        weather_overrides = {}
        if data.get("rainfall_mm") is not None and str(data.get("rainfall_mm")).strip() != "":
            try:
                weather_overrides["annual_rainfall_mm"] = float(data["rainfall_mm"])
                weather_overrides["monsoon_rainfall_mm"] = float(data["rainfall_mm"]) * 0.75
            except (ValueError, TypeError):
                pass
        if data.get("temperature_c") is not None and str(data.get("temperature_c")).strip() != "":
            try:
                weather_overrides["annual_mean_temp_c"] = float(data["temperature_c"])
                weather_overrides["monsoon_mean_temp_c"] = float(data["temperature_c"]) + 1.0
            except (ValueError, TypeError):
                pass

    try:
        prediction_result = predictor.predict_farm_flow(
            state=state,
            district=district,
            crop=crop,
            soil_type=soil_type,
            area_acres=area_acres,
            weather_overrides=weather_overrides
        )

        # Save to user history if authenticated
        user_id = session.get("user_id")
        history_entry = None
        if user_id:
            curr = prediction_result["current_plan"]
            history_record = {
                "state": state,
                "district": district,
                "crop": crop,
                "soil_type": soil_type,
                "area_acres": area_acres,
                "predicted_yield_q_acre": curr["predicted_yield_q_acre"],
                "total_yield_quintals": curr["total_yield_quintals"],
                "expected_amount_rs": curr["expected_amount_rs"],
                "risk_score": curr["risk_score"],
                "risk_level": curr["risk_level"]
            }
            history_entry = auth.add_prediction_history(user_id, history_record)

        return jsonify({
            "success": True,
            "prediction": prediction_result,
            "history_saved": history_entry is not None
        }), 200

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


# -------------------------------------------------------------
# "Try Another Crop Plan" Simulator Endpoint
# -------------------------------------------------------------
@app.route("/api/simulate", methods=["POST"])
def api_simulate():
    data = request.get_json() or {}
    current_plan = data.get("current_plan")
    new_plan = data.get("new_plan")

    if not current_plan or not new_plan:
        return jsonify({"success": False, "error": "Both current_plan and new_plan are required"}), 400

    try:
        simulation_result = predictor.simulate_crop_plan(current_plan, new_plan)
        return jsonify({
            "success": True,
            "simulation": simulation_result
        }), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


# -------------------------------------------------------------
# Feature 1: Target Achievement Path Endpoint
# -------------------------------------------------------------
@app.route("/api/target-path", methods=["POST"])
def api_target_path():
    data = request.get_json() or {}
    current_plan = data.get("current_plan")
    target_revenue = data.get("target_revenue")

    if not current_plan:
        return jsonify({"success": False, "error": "Missing 'current_plan' object"}), 400
    if target_revenue is None:
        return jsonify({"success": False, "error": "Missing 'target_revenue' parameter"}), 400

    try:
        target_rev_val = float(target_revenue)
        if target_rev_val <= 0 or not (target_rev_val < float("inf")):
            return jsonify({"success": False, "error": "Target revenue must be a positive finite number"}), 400
    except (ValueError, TypeError):
        return jsonify({"success": False, "error": "Invalid target revenue value"}), 400

    try:
        result = target_path.evaluate_target_paths(current_plan, target_rev_val)
        return jsonify(result), 200
    except ValueError as ve:
        return jsonify({"success": False, "error": str(ve)}), 400
    except Exception as e:
        return jsonify({"success": False, "error": f"Target path calculation failed: {str(e)}"}), 500


# -------------------------------------------------------------
# Feature 2: Crop Portfolio Optimizer Endpoint
# -------------------------------------------------------------
@app.route("/api/portfolio-optimize", methods=["POST"])
def api_portfolio_optimize():
    data = request.get_json() or {}
    total_area_acres = data.get("total_area_acres")
    target_revenue = data.get("target_revenue")
    risk_preference = data.get("risk_preference", "balanced")
    farm_conditions = data.get("farm_conditions")

    if total_area_acres is None:
        return jsonify({"success": False, "error": "Missing 'total_area_acres' parameter"}), 400
    if target_revenue is None:
        return jsonify({"success": False, "error": "Missing 'target_revenue' parameter"}), 400
    if not farm_conditions:
        return jsonify({"success": False, "error": "Missing 'farm_conditions' object"}), 400

    try:
        area_val = float(total_area_acres)
        if area_val <= 0 or not (area_val < float("inf")):
            return jsonify({"success": False, "error": "Total area must be greater than 0"}), 400
    except (ValueError, TypeError):
        return jsonify({"success": False, "error": "Invalid total area value"}), 400

    try:
        target_rev_val = float(target_revenue)
        if target_rev_val <= 0 or not (target_rev_val < float("inf")):
            return jsonify({"success": False, "error": "Target revenue must be greater than 0"}), 400
    except (ValueError, TypeError):
        return jsonify({"success": False, "error": "Invalid target revenue value"}), 400

    if risk_preference not in ["conservative", "balanced", "aggressive"]:
        return jsonify({"success": False, "error": "Invalid risk preference. Choose: conservative, balanced, or aggressive"}), 400

    try:
        result = portfolio_optimizer.optimize_crop_portfolio(
            total_area_acres=area_val,
            target_revenue=target_rev_val,
            risk_preference=risk_preference,
            farm_conditions=farm_conditions
        )
        return jsonify(result), 200
    except ValueError as ve:
        return jsonify({"success": False, "error": str(ve)}), 400
    except Exception as e:
        return jsonify({"success": False, "error": f"Portfolio optimization failed: {str(e)}"}), 500


# -------------------------------------------------------------
# Feature 3: Farm Survival Simulator Endpoint
# -------------------------------------------------------------
@app.route("/api/survival-test", methods=["POST"])
def api_survival_test():
    data = request.get_json() or {}
    farm_plan = data.get("farm_plan")
    target_revenue = data.get("target_revenue")

    if not farm_plan:
        return jsonify({"success": False, "error": "Missing 'farm_plan' object"}), 400
    if target_revenue is None:
        return jsonify({"success": False, "error": "Missing 'target_revenue' parameter"}), 400

    try:
        target_rev_val = float(target_revenue)
        if target_rev_val <= 0 or not (target_rev_val < float("inf")):
            return jsonify({"success": False, "error": "Target revenue must be greater than 0"}), 400
    except (ValueError, TypeError):
        return jsonify({"success": False, "error": "Invalid target revenue value"}), 400

    try:
        result = survival_simulator.evaluate_survival_scenarios(farm_plan, target_rev_val)
        return jsonify(result), 200
    except ValueError as ve:
        return jsonify({"success": False, "error": str(ve)}), 400
    except Exception as e:
        return jsonify({"success": False, "error": f"Survival simulation failed: {str(e)}"}), 500


# -------------------------------------------------------------
# Prediction History Endpoint
# -------------------------------------------------------------
@app.route("/api/history", methods=["GET"])
def api_history():
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"success": False, "error": "Authentication required", "history": []}), 401

    limit = request.args.get("limit", 20, type=int)
    history_records = auth.get_prediction_history(user_id, limit=limit)
    return jsonify({
        "success": True,
        "history": history_records
    }), 200


# -------------------------------------------------------------
# Model Benchmark Metrics Endpoint
# -------------------------------------------------------------
@app.route("/api/metrics", methods=["GET"])
def api_metrics():
    artifacts = predictor.get_artifacts()
    metrics = artifacts.get("evaluation_metrics", {})
    return jsonify(metrics), 200


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    print(f"Starting AgriSampada Backend server on http://127.0.0.1:{port}")
    app.run(host="0.0.0.0", port=port, debug=False)

