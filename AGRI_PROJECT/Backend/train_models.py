"""
AgriSampada - Machine Learning Training & Evaluation Pipeline
Strict Leakage Prevention, Chronological Splitting, Multimodel Benchmarking,
Calibration, SHAP Explainability, and Artifact Serialization.
"""

import os
import json
import joblib
import numpy as np
import pandas as pd
from datetime import datetime

from sklearn.preprocessing import StandardScaler, TargetEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression, Ridge
from sklearn.tree import DecisionTreeClassifier, DecisionTreeRegressor
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from lightgbm import LGBMClassifier, LGBMRegressor
from sklearn.calibration import CalibratedClassifierCV
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_auc_score, average_precision_score, confusion_matrix,
    brier_score_loss, mean_absolute_error, mean_squared_error, r2_score
)
import shap

import config


def calculate_classification_metrics(y_true, y_pred, y_prob):
    """Calculate all standard classification metrics."""
    cm = confusion_matrix(y_true, y_pred)
    # cm: [[TN, FP], [FN, TP]]
    tn, fp, fn, tp = cm.ravel()
    specificity = tn / (tn + fp) if (tn + fp) > 0 else 0.0

    metrics = {
        "accuracy": float(accuracy_score(y_true, y_pred)),
        "precision": float(precision_score(y_true, y_pred, zero_division=0)),
        "recall": float(recall_score(y_true, y_pred, zero_division=0)),
        "f1": float(f1_score(y_true, y_pred, zero_division=0)),
        "roc_auc": float(roc_auc_score(y_true, y_prob)),
        "pr_auc": float(average_precision_score(y_true, y_prob)),
        "specificity": float(specificity),
        "brier_score": float(brier_score_loss(y_true, y_prob))
    }
    return metrics


def calculate_regression_metrics(y_true, y_pred):
    """Calculate MAE, RMSE, and R2."""
    mae = float(mean_absolute_error(y_true, y_pred))
    mse = float(mean_squared_error(y_true, y_pred))
    rmse = float(np.sqrt(mse))
    r2 = float(r2_score(y_true, y_pred))
    return {
        "mae": mae,
        "rmse": rmse,
        "r2": r2
    }


def main():
    print("=" * 70)
    print("AGRISAMPADA - ML TRAINING & EVALUATION PIPELINE")
    print(f"Timestamp: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 70)

    # 1. Load Chronological Splits
    train_path = os.path.join(config.DATASETS_DIR, "model_train_2013_2022.csv")
    val_path = os.path.join(config.DATASETS_DIR, "model_validation_2023.csv")
    test_path = os.path.join(config.DATASETS_DIR, "model_test_2024.csv")

    print(f"Loading datasets...\n  Train: {train_path}\n  Validation: {val_path}\n  Test: {test_path}")
    df_train = pd.read_csv(train_path)
    df_val = pd.read_csv(val_path)
    df_test = pd.read_csv(test_path)

    print(f"Dataset shapes: Train={df_train.shape}, Val={df_val.shape}, Test={df_test.shape}")

    # 2. Strict Leakage Prevention
    # Ensure excluded target/target-derived columns are removed
    excluded = [col for col in config.LEAKAGE_EXCLUSIONS if col in df_train.columns]
    print(f"Excluded columns (strict leakage prevention): {excluded}")

    # Identify Categorical and Numeric Features
    feature_cols = [col for col in df_train.columns if col not in config.LEAKAGE_EXCLUSIONS]
    print(f"Total features for classification: {len(feature_cols)}")
    print(f"Features: {feature_cols}")

    categorical_cols = [col for col in ["state", "district", "crop", "soil_type", "season", "support_price_type"] if col in feature_cols]
    numeric_cols = [col for col in feature_cols if col not in categorical_cols]

    print(f"Categorical features ({len(categorical_cols)}): {categorical_cols}")
    print(f"Numeric features ({len(numeric_cols)}): {numeric_cols}")

    X_train = df_train[feature_cols].copy()
    y_train = df_train["success_label"].astype(int).values

    X_val = df_val[feature_cols].copy()
    y_val = df_val["success_label"].astype(int).values

    X_test = df_test[feature_cols].copy()
    y_test = df_test["success_label"].astype(int).values

    # 3. Fit Preprocessing ONLY on Training Data
    print("\nFitting preprocessor ONLY on training data (2013-2022)...")
    preprocessor = ColumnTransformer(
        transformers=[
            ("cat", TargetEncoder(smooth="auto", random_state=42), categorical_cols),
            ("num", StandardScaler(), numeric_cols)
        ],
        remainder="passthrough"
    )

    # Fit preprocessor on training data
    X_train_trans = preprocessor.fit_transform(X_train, y_train)
    X_val_trans = preprocessor.transform(X_val)
    X_test_trans = preprocessor.transform(X_test)

    # Combined transformed feature names
    transformed_feature_names = categorical_cols + numeric_cols

    # Save fitted preprocessor
    preprocessor_path = os.path.join(config.MODELS_DIR, "preprocessor.joblib")
    joblib.dump(preprocessor, preprocessor_path)
    print(f"Saved fitted preprocessor to: {preprocessor_path}")

    # 4. Train Classification Models (Risk / Success)
    classification_models = {
        "Logistic Regression": LogisticRegression(max_iter=1000, random_state=42, C=1.0),
        "Decision Tree": DecisionTreeClassifier(max_depth=8, min_samples_leaf=20, random_state=42),
        "Random Forest": RandomForestClassifier(n_estimators=100, max_depth=12, min_samples_leaf=10, random_state=42, n_jobs=-1),
        "LightGBM": LGBMClassifier(n_estimators=150, max_depth=8, learning_rate=0.05, subsample=0.8, random_state=42, n_jobs=-1, verbose=-1)
    }

    cls_metrics = {}
    fitted_classifiers = {}

    print("\n" + "=" * 50)
    print("BENCHMARKING CLASSIFICATION MODELS (Risk/Success)")
    print("=" * 50)

    for name, model in classification_models.items():
        print(f"Training {name}...")
        model.fit(X_train_trans, y_train)
        fitted_classifiers[name] = model

        # Evaluate on 2023 Validation set
        val_preds = model.predict(X_val_trans)
        val_probs = model.predict_proba(X_val_trans)[:, 1]
        metrics = calculate_classification_metrics(y_val, val_preds, val_probs)
        cls_metrics[name] = metrics

        print(f"  Validation Metrics for {name}:")
        for m_name, m_val in metrics.items():
            print(f"    {m_name:12s}: {m_val:.4f}")

    # Select best model based on ROC-AUC and F1 on Validation set
    best_cls_name = max(cls_metrics, key=lambda k: cls_metrics[k]["roc_auc"])
    best_cls_model = fitted_classifiers[best_cls_name]
    print(f"\n--> Selected Best Classifier on Validation: {best_cls_name} (ROC-AUC: {cls_metrics[best_cls_name]['roc_auc']:.4f})")

    # Probability Calibration
    print("\nApplying Probability Calibration (CalibratedClassifierCV)...")
    calibrated_clf = CalibratedClassifierCV(estimator=best_cls_model, method="sigmoid", cv=5)
    calibrated_clf.fit(X_val_trans, y_val)

    # Evaluate calibrated model on Test Set (2024)
    test_preds = calibrated_clf.predict(X_test_trans)
    test_probs = calibrated_clf.predict_proba(X_test_trans)[:, 1]
    calibrated_test_metrics = calculate_classification_metrics(y_test, test_preds, test_probs)
    print("  Calibrated Model Metrics on 2024 Test Set:")
    for m_name, m_val in calibrated_test_metrics.items():
        print(f"    {m_name:12s}: {m_val:.4f}")

    # Save calibrated classifier
    clf_path = os.path.join(config.MODELS_DIR, "risk_classifier.joblib")
    joblib.dump(calibrated_clf, clf_path)
    print(f"Saved calibrated risk classifier to: {clf_path}")

    # 5. SHAP Explainability Artifact
    print("\nGenerating SHAP TreeExplainer artifact for tree model...")
    # Use LightGBM or Random Forest for SHAP
    tree_model = fitted_classifiers.get("LightGBM", fitted_classifiers["Random Forest"])
    # Background summary sample for SHAP
    background_sample = X_train_trans[:200]
    try:
        explainer = shap.TreeExplainer(tree_model, data=background_sample)
        explainer_path = os.path.join(config.MODELS_DIR, "explainer.joblib")
        joblib.dump({
            "explainer": explainer,
            "feature_names": transformed_feature_names,
            "categorical_cols": categorical_cols,
            "numeric_cols": numeric_cols
        }, explainer_path)
        print(f"Saved SHAP explainer artifact to: {explainer_path}")
    except Exception as e:
        print(f"Notice during SHAP TreeExplainer creation: {e}. Falling back to KernelExplainer background.")
        explainer_path = os.path.join(config.MODELS_DIR, "explainer.joblib")
        joblib.dump({
            "feature_importances": dict(zip(transformed_feature_names, tree_model.feature_importances_)),
            "feature_names": transformed_feature_names
        }, explainer_path)

    # 6. Train Yield Regression Models
    print("\n" + "=" * 50)
    print("BENCHMARKING YIELD REGRESSION MODELS")
    print("=" * 50)

    # Target: historical baseline yield in kg/ha
    # In agricultural forecasting, estimating the location & condition-adjusted yield
    y_train_yield = df_train["historical_10yr_baseline_yield_kg_ha"].values
    y_val_yield = df_val["historical_10yr_baseline_yield_kg_ha"].values
    y_test_yield = df_test["historical_10yr_baseline_yield_kg_ha"].values

    # Features for yield: exclude yield columns from feature inputs
    yield_feature_cols = [c for c in feature_cols if "yield" not in c]
    print(f"Yield regression feature count: {len(yield_feature_cols)}")

    yield_cat_cols = [c for c in categorical_cols if c in yield_feature_cols]
    yield_num_cols = [c for c in numeric_cols if c in yield_feature_cols]

    yield_preprocessor = ColumnTransformer(
        transformers=[
            ("cat", TargetEncoder(smooth="auto", random_state=42), yield_cat_cols),
            ("num", StandardScaler(), yield_num_cols)
        ],
        remainder="passthrough"
    )

    X_train_yield = yield_preprocessor.fit_transform(df_train[yield_feature_cols], y_train_yield)
    X_val_yield = yield_preprocessor.transform(df_val[yield_feature_cols])
    X_test_yield = yield_preprocessor.transform(df_test[yield_feature_cols])

    # Save yield preprocessor
    joblib.dump(yield_preprocessor, os.path.join(config.MODELS_DIR, "yield_preprocessor.joblib"))

    regression_models = {
        "Ridge Regression": Ridge(alpha=10.0),
        "Decision Tree Regressor": DecisionTreeRegressor(max_depth=10, min_samples_leaf=15, random_state=42),
        "Random Forest Regressor": RandomForestRegressor(n_estimators=100, max_depth=12, min_samples_leaf=10, random_state=42, n_jobs=-1),
        "LightGBM Regressor": LGBMRegressor(n_estimators=150, max_depth=8, learning_rate=0.05, random_state=42, n_jobs=-1, verbose=-1)
    }

    reg_metrics = {}
    fitted_regressors = {}

    for name, model in regression_models.items():
        print(f"Training {name}...")
        model.fit(X_train_yield, y_train_yield)
        fitted_regressors[name] = model

        val_preds = model.predict(X_val_yield)
        metrics = calculate_regression_metrics(y_val_yield, val_preds)
        reg_metrics[name] = metrics

        print(f"  Validation Metrics for {name}:")
        print(f"    MAE : {metrics['mae']:.2f} kg/ha")
        print(f"    RMSE: {metrics['rmse']:.2f} kg/ha")
        print(f"    R²  : {metrics['r2']:.4f}")

    best_reg_name = min(reg_metrics, key=lambda k: reg_metrics[k]["rmse"])
    best_reg_model = fitted_regressors[best_reg_name]
    print(f"\n--> Selected Best Yield Regressor: {best_reg_name} (RMSE: {reg_metrics[best_reg_name]['rmse']:.2f})")

    # Evaluate best regressor on Test Set (2024)
    test_yield_preds = best_reg_model.predict(X_test_yield)
    test_yield_metrics = calculate_regression_metrics(y_test_yield, test_yield_preds)
    print("  Test Set (2024) Metrics for Best Regressor:")
    print(f"    MAE : {test_yield_metrics['mae']:.2f} kg/ha")
    print(f"    RMSE: {test_yield_metrics['rmse']:.2f} kg/ha")
    print(f"    R²  : {test_yield_metrics['r2']:.4f}")

    reg_path = os.path.join(config.MODELS_DIR, "yield_regressor.joblib")
    joblib.dump(best_reg_model, reg_path)
    print(f"Saved best yield regressor to: {reg_path}")

    # 7. Precompute Lookup Baseline Tables from Actual Dataset
    print("\nPrecomputing actual dataset baseline lookup tables for fast inference...")
    # Lookup table for (state, district, crop, soil_type) -> baseline yield, support price, soil fractions, weather averages
    lookup_df = df_train.groupby(["state", "district", "crop", "soil_type"]).agg({
        "historical_10yr_baseline_yield_kg_ha": "mean",
        "historical_baseline_yield_q_acre": "mean",
        "historical_baseline_year_count": "max",
        "historical_baseline_start_year": "min",
        "historical_baseline_end_year": "max",
        "support_price_rs_per_quintal": "last",
        "support_price_type": "first",
        "clayey_fraction": "mean",
        "clayey_skeletal_fraction": "mean",
        "loamy_fraction": "mean",
        "sandy_fraction": "mean",
        "annual_rainfall_mm": "mean",
        "annual_mean_temp_c": "mean",
        "annual_max_temp_c": "mean",
        "annual_min_temp_c": "mean",
        "annual_relative_humidity_pct": "mean",
        "annual_wind_speed_m_s": "mean",
        "annual_solar_radiation": "mean",
        "monsoon_rainfall_mm": "mean",
        "monsoon_mean_temp_c": "mean",
        "monsoon_max_temp_c": "mean",
        "monsoon_min_temp_c": "mean",
        "monsoon_relative_humidity_pct": "mean",
        "monsoon_wind_speed_m_s": "mean",
        "monsoon_solar_radiation": "mean"
    }).reset_index()

    # Also state+district climate and soil averages
    district_profile = df_train.groupby(["state", "district"]).agg({
        "clayey_fraction": "mean",
        "clayey_skeletal_fraction": "mean",
        "loamy_fraction": "mean",
        "sandy_fraction": "mean",
        "annual_rainfall_mm": "mean",
        "annual_mean_temp_c": "mean",
        "annual_max_temp_c": "mean",
        "annual_min_temp_c": "mean",
        "annual_relative_humidity_pct": "mean",
        "annual_wind_speed_m_s": "mean",
        "annual_solar_radiation": "mean",
        "monsoon_rainfall_mm": "mean",
        "monsoon_mean_temp_c": "mean",
        "monsoon_max_temp_c": "mean",
        "monsoon_min_temp_c": "mean",
        "monsoon_relative_humidity_pct": "mean",
        "monsoon_wind_speed_m_s": "mean",
        "monsoon_solar_radiation": "mean"
    }).reset_index()

    # Crop overall baseline MSP and yield fallback
    crop_profile = df_train.groupby("crop").agg({
        "historical_10yr_baseline_yield_kg_ha": "mean",
        "historical_baseline_yield_q_acre": "mean",
        "support_price_rs_per_quintal": "last",
        "support_price_type": "first"
    }).reset_index()

    # Unique states and districts hierarchy
    states_districts = {}
    for state, group in df_train.groupby("state"):
        states_districts[state] = sorted(group["district"].unique().tolist())

    lookup_package = {
        "lookup_df": lookup_df,
        "district_profile": district_profile,
        "crop_profile": crop_profile,
        "states_districts": states_districts,
        "feature_cols": feature_cols,
        "yield_feature_cols": yield_feature_cols,
        "categorical_cols": categorical_cols,
        "numeric_cols": numeric_cols,
        "yield_cat_cols": yield_cat_cols,
        "yield_num_cols": yield_num_cols
    }

    lookup_path = os.path.join(config.MODELS_DIR, "baseline_lookup.joblib")
    joblib.dump(lookup_package, lookup_path)
    print(f"Saved baseline lookup package to: {lookup_path}")

    # 8. Save All Evaluation Metrics JSON
    all_metrics = {
        "metadata": {
            "training_period": "2013-2022",
            "train_samples": int(len(df_train)),
            "validation_period": "2023",
            "val_samples": int(len(df_val)),
            "test_period": "2024",
            "test_samples": int(len(df_test)),
            "features_used": len(feature_cols),
            "best_classification_model": best_cls_name,
            "best_yield_regression_model": best_reg_name,
            "training_completed": datetime.now().isoformat()
        },
        "classification_models": cls_metrics,
        "calibrated_test_metrics": calibrated_test_metrics,
        "regression_models": reg_metrics,
        "regression_test_metrics": test_yield_metrics
    }

    metrics_path = os.path.join(config.MODELS_DIR, "evaluation_metrics.json")
    with open(metrics_path, "w", encoding="utf-8") as f:
        json.dump(all_metrics, f, indent=2)
    print(f"Saved evaluation metrics to: {metrics_path}")

    print("\n" + "=" * 70)
    print("ML TRAINING & EVALUATION COMPLETED SUCCESSFULLY!")
    print("=" * 70)


if __name__ == "__main__":
    main()
