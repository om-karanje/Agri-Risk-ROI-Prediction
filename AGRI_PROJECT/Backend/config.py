import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(BASE_DIR)
DATASETS_DIR = os.path.join(PROJECT_ROOT, "Datasets")
DATA_DIR = os.path.join(BASE_DIR, "data")
MODELS_DIR = os.path.join(BASE_DIR, "models")
FRONTEND_DIR = os.path.join(PROJECT_ROOT, "Frontend")

# Ensure directories exist
os.makedirs(DATA_DIR, exist_ok=True)
os.makedirs(MODELS_DIR, exist_ok=True)

SECRET_KEY = os.environ.get("SECRET_KEY")
USERS_FILE = os.path.join(DATA_DIR, "users.json")
HISTORY_FILE = os.path.join(DATA_DIR, "history.json")

# Excluded target-derived features for strict leakage prevention
LEAKAGE_EXCLUSIONS = [
    "yield_kg_ha",
    "yield_q_acre",
    "production_tonnes",
    "actual_revenue_rs_per_acre",
    "revenue_vs_target_ratio",
    "yield_vs_historical_baseline_ratio",
    "target_revenue_rs_per_acre",
    "success_label",
    "soil_data_status",
    "climate_data_status",
    "environmental_data_status",
]

# Supported crops from the actual dataset
SUPPORTED_CROPS = [
    "Arhar/Tur",
    "Bajra",
    "Gram",
    "Groundnut",
    "Jowar",
    "Maize",
    "Ragi",
    "Rice",
    "Soyabean",
    "Sugarcane",
    "Urad",
    "Wheat"
]

# Supported soil types from the dataset
SUPPORTED_SOILS = [
    "Loamy",
    "Clayey",
    "Sandy",
    "Clayey skeletal"
]
