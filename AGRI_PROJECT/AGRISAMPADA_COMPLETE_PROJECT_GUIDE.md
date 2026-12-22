# AgriSampada — Complete Project Description, Frontend-to-Backend Guide & Workflow

> **Purpose of This Document:**  
> This guide explains the **entire AgriSampada project** in simple, clear language — covering what the platform does, every screen and button on the frontend, how each backend module works, which modules connect with each other, and step-by-step workflows from start to finish.

---

## 1. What Is AgriSampada? (Simple Overview)

**AgriSampada** is a smart farming helper web application built for Indian farmers. Before a farmer spends money on seeds, fertilizer, and labor, AgriSampada helps them answer 6 real-world questions:

1. **How much crop will my land produce?** (*Expected Harvest in Quintals & kg/ha*)
2. **How much money can I earn at government MSP/FRP rates?** (*Expected Income & Safe Expected Income*)
3. **How risky is growing this crop in my district?** (*Crop Risk Score + simple reasons why risk is high or low*)
4. **Which other crops might give better income or lower risk on my exact farm?** (*Better Crop Options & Crop Simulator*)
5. **If I want to earn a specific target income (e.g., ₹4,00,000), how do I get there?** (*Income Goal Planner & Best Crop Mix*)
6. **Will my income survive bad weather like drought, heatwaves, or heavy rain?** (*Weather & Shock Safety Check*)

Everything is backed by **67,826 real Indian agricultural and weather records (2013–2025)** covering **34 States/UTs**, **745 Districts**, **12 Major Crops**, and **4 Soil Types**, and the whole website works in **3 languages**: **English**, **Marathi (मराठी)**, and **Hindi (हिंदी)**.

---

## 2. Technology Stack & Project Folder Structure

| Layer | Technology Used | Role in the Project |
| :--- | :--- | :--- |
| **Frontend (UI)** | HTML5, CSS3, Vanilla JavaScript (`ES6+`), SVG Charts | 9 separate webpages, interactive forms, SVG speedometers/meters, trilingual translation |
| **Backend (Server)** | Python 3.13, Flask (`app.py`), Werkzeug Security | Serves webpages, handles login/sessions, runs ML predictions & optimization APIs |
| **Machine Learning** | Scikit-Learn (`RandomForestClassifier`, `CalibratedClassifierCV`, `TargetEncoder`, `StandardScaler`), `LightGBM` (`LGBMRegressor`), `SHAP` (`TreeExplainer`), `joblib`, `pandas`, `numpy` | Predicts yield & risk probability, extracts feature explanations |
| **Storage** | JSON files (`users.json`, `history.json`), `.joblib` model files, `.csv` datasets | Stores farmer accounts, prediction history, and pre-trained models |

### Folder Structure
```text
AGRI_PROJECT/
├── requirements.txt                  # Python libraries needed to run the project
├── Backend/
│   ├── app.py                        # Main Flask web server, page routes & REST APIs
│   ├── config.py                     # File paths, supported 12 crops, 4 soils, leakage exclusion list
│   ├── auth.py                       # Farmer registration, login, password hashing, history storage
│   ├── predictor.py                  # Core ML prediction, MSP revenue, risk reasons, alternatives, simulation
│   ├── scenario_engine.py            # Shared helper that validates farm plans & runs "what-if" scenarios
│   ├── target_path.py                # Feature 1: Finds step-by-step pathways to reach an income goal
│   ├── portfolio_optimizer.py        # Feature 2: Divides land across 2-3 crops by safety/profit preference
│   ├── survival_simulator.py         # Feature 3: Tests crop income across 7 weather conditions
│   ├── train_models.py               # Offline script used to train and benchmark the ML models
│   ├── data/
│   │   ├── users.json                # Registered farmer accounts (with salted hashed passwords)
│   │   └── history.json              # Saved farm check history per user
│   └── models/
│       ├── risk_classifier.joblib    # Calibrated Random Forest model (predicts crop success/risk)
│       ├── preprocessor.joblib       # TargetEncoder + StandardScaler for risk model
│       ├── yield_regressor.joblib    # LightGBM Regressor (predicts crop yield in kg/ha)
│       ├── yield_preprocessor.joblib # TargetEncoder + StandardScaler for yield model
│       ├── explainer.joblib          # TreeSHAP explainer for extracting risk reasons
│       ├── baseline_lookup.joblib    # Precomputed district weather, soil & 10-yr crop averages
│       └── evaluation_metrics.json   # Saved 2023 validation & 2024 test accuracy tables
├── Frontend/
│   ├── login.html                    # Page 1: Login & Register gate
│   ├── index.html                    # Page 2: Dashboard (Main Farm Prediction & Analysis)
│   ├── simulator.html                # Page 3: Crop Simulator (Try Another Crop Plan)
│   ├── target-path.html              # Page 4: Income Goal (How to Reach Your Income Goal)
│   ├── portfolio.html                # Page 5: Crop Mix (Best Crop Mix for Your Land)
│   ├── survival.html                 # Page 6: Weather Check (Weather & Shock Safety Check)
│   ├── strategy.html                 # Page 7: Farm Plan (Complete Synthesized Farm Action Plan)
│   ├── history.html                  # Page 8: History (Saved Farm Checks)
│   ├── audit.html                    # Page 9: Accuracy (Model Validation & Quality Check)
│   ├── css/style.css                 # Dark-emerald glassmorphism UI styles & responsive layouts
│   └── js/
│       ├── app.js                    # Page initialization, API calls, localStorage sync, DOM rendering
│       ├── charts.js                 # Custom SVG risk gauge, goal bar, allocation bar & safety meter
│       └── i18n.js                   # Real-time English / Marathi / Hindi dictionary & switcher
└── Datasets/                         # Training, validation, test CSVs & dataset documentation
```

---

## 3. Overall System Workflow

### 3.1 Step-by-Step User Journey Workflow

```mermaid
flowchart TD
    START(["User Opens http://127.0.0.1:5000/"]) --> CHECK_AUTH{"Is User Logged In?<br/>(Flask Session Check)"}
    CHECK_AUTH -->|"No"| LOGIN_PAGE["Page 1: Login / Register (/login)<br/>Sign in or create a new farmer account"]
    LOGIN_PAGE -->|"POST /api/auth/login or /register"| CHECK_AUTH
    CHECK_AUTH -->|"Yes"| DASHBOARD["Page 2: Dashboard (/dashboard)<br/>Enter State, District, Crop, Soil & Land Size"]

    DASHBOARD -->|"POST /api/predict<br/>Saves result in browser localStorage<br/>+ Backend history.json"| RESULTS["View Harvest, Income, Risk Gauge,<br/>Risk Reasons & Better Crop Options"]

    RESULTS --> SIM["Page 3: Crop Simulator (/simulator)<br/>Compare current plan vs another crop/weather"]
    RESULTS --> GOAL["Page 4: Income Goal (/target-path)<br/>Find step-by-step ways to hit ₹ target"]
    RESULTS --> MIX["Page 5: Crop Mix (/portfolio)<br/>Divide land across 2–3 crops safely"]
    RESULTS --> WEATHER["Page 6: Weather Check (/survival)<br/>Stress-test across 7 weather conditions"]
    RESULTS --> PLAN["Page 7: Farm Plan (/strategy)<br/>Combined executive action plan"]
    RESULTS --> HIST["Page 8: History (/history)<br/>View all past saved farm checks"]
    RESULTS --> AUDIT["Page 9: Accuracy (/audit)<br/>Inspect 2013–2024 ML accuracy metrics"]

    SIM & GOAL & MIX & WEATHER & PLAN & HIST & AUDIT -->|"Click Logout"| LOGOUT["POST /api/auth/logout<br/>Clears session & localStorage"] --> LOGIN_PAGE
```

### 3.2 How State Flows Across Separate Webpages
- When you log in on `/login`, Flask stores your `user_id` inside an encrypted `HTTPOnly` session cookie.
- Whenever you visit any protected route (`/dashboard`, `/simulator`, `/target-path`, `/portfolio`, `/survival`, `/strategy`, `/history`, `/audit`), **both** the Flask backend (`_is_authenticated()`) and `app.js` (`checkAuthSession()`) verify your session. If not logged in, you are redirected straight to `/login`.
- When you run a prediction on the **Dashboard** (or update the **Active Farm Details** bar on any tool page), `app.js` saves `AppState` (`formInputs`, `lastPrediction`, `targetRevenue`, and latest tool results) in browser `localStorage` (`agrisampada_app_state`).
- Because of this shared `localStorage` + the **Active Farm Details** bar at the top of `/simulator`, `/target-path`, `/portfolio`, `/survival`, and `/strategy`:
  - Navigating between pages immediately carries over your current farm plan without making you re-enter it.
  - Opening any tool page directly after login also works — you can select or change your farm details right inside that page's top context bar!

---

## 4. Detailed Explanation of Every Frontend Webpage (Everything Shown on Screen)

### Shared Elements on Every Authenticated Page
1. **Top Navigation Bar (`<header class="navbar">`)**:
   - **Brand Logo (`AgriSampada`)**: Clicking it returns you to `/dashboard`.
   - **8 Page Tabs**: `Dashboard`, `Crop Simulator`, `Income Goal`, `Crop Mix`, `Weather Check`, `Farm Plan`, `History`, `Accuracy` (the active page is highlighted in green).
   - **User Profile Badge**: Green status dot + logged-in farmer's name (e.g., `Ramesh Patil`).
   - **Logout Button**: Ends session, clears cached state, and returns to `/login`.
2. **Bottom-Right Floating Language Switcher**:
   - Buttons for **English**, **मराठी**, and **हिंदी**.
   - Clicking any language instantly translates labels, headings, buttons, risk badges, and placeholders across the page and saves the choice in `localStorage` (`agrisampada_lang`).
3. **Active Farm Details Bar (`#farm-context-bar`)** *(shown on Crop Simulator, Income Goal, Crop Mix, Weather Check, and Farm Plan)*:
   - Displays summary pills for your active farm: `📍 District, State`, `🌱 Crop (Soil)`, `📏 Acres`, `💰 Expected Income`, `⚡ Risk %`.
   - Includes a **Change Farm Details** toggle button that opens an inline form so you can switch State, District, Crop, Soil, or Acres directly on that page and re-run results.

---

### Page 1: Login & Register (`login.html` — `/login`)
- **Purpose**: Protects the platform so each farmer gets a personalized account and saved prediction history.
- **What is shown on screen**:
  - **AgriSampada Logo & Header** (`Farmer Login` / `Farmer Registration`).
  - **Login / Register Tabs** + bottom switch links (`Register here` / `Sign in here`).
  - **Login Form**: `Phone Number or Email`, `Password`, and `Sign In` button.
  - **Register Form**: `Full Name`, `Phone Number or Email`, `Password`, `State (Optional)`, and `Create Farmer Account` button.
  - **Inline Alert Box (`#auth-alert-box`)**: Shows clear red error messages (e.g., wrong password, duplicate account) without popups.
  - **Demo Hint**: Shows demo farmer credentials (`ramesh.farmer@example.com` / `SecurePassword123`).

---

### Page 2: Dashboard (`index.html` — `/` or `/dashboard`)
- **Purpose**: The starting workspace where you enter farm details and get instant yield, income, risk, risk reasons, and better crop recommendations.
- **What is shown on screen**:
  1. **Hero Banner**: Title (*"Smart Crop & Income Guide"*), short explanation, and 4 highlight pills (`67,000+ Farm Records`, `Reliable Risk Check`, `12 Major Indian Crops`, `Verified Farm Data`).
  2. **Left Column — Enter Your Farm & Crop Details Form**:
     - **State** dropdown (34 Indian States/UTs; defaults to `Maharashtra`).
     - **District** dropdown (cascades dynamically from State; defaults to `Pune`).
     - **Crop to Grow** dropdown (12 crops: Arhar/Tur, Bajra, Gram, Groundnut, Jowar, Maize, Ragi, Rice, Soyabean, Sugarcane, Urad, Wheat).
     - **Soil Type** dropdown (Loamy, Clayey, Sandy, Clayey skeletal — with Marathi/Hindi soil descriptions).
     - **Land Size (Acres)** numeric input + **Quick Area Pills** (`1 Acre`, `2.5 Acres`, `5 Acres`, `10 Acres`).
     - **Weather Adjustments (Optional)** expandable accordion: Lets you override **Expected Rainfall (mm)** and **Average Temperature (°C)** (placeholders automatically show the district's normal historical values).
     - **Check Yield, Income & Risk** submit button.
  3. **Right Column — Results Area**:
     - **Card 1 — Expected Harvest**: Total harvest in **Quintals** (large number) + standard metric yield in **kg/ha** (`1 quintal/acre = 247.105 kg/ha`).
     - **Card 2 — Expected Income (₹)**:
       - **Total Farm Output Value**: `Total Quintals × Govt. Support Rate`.
       - **Govt. Support Rate**: Shows ₹/quintal and whether it is **MSP** (Minimum Support Price) or **FRP** (Fair and Remunerative Price for Sugarcane).
       - **Safe Expected Income**: Risk-adjusted conservative income (`Expected Income × Chance of Good Harvest`), helping farmers budget safely without assuming best-case conditions.
     - **Card 3 — Crop Risk Score (SVG Speedometer Gauge)**:
       - Animated needle gauge from `0%` to `100%`.
       - Risk badge: **LOW RISK** (`< 35%`), **MEDIUM RISK** (`35% – 65%`), or **HIGH RISK** (`> 65%`).
       - **Chance of Good Harvest** (`P(success)`) and **Chance of Loss / Risk** (`P(risk)`).
     - **Why Is Your Crop Risk High or Low?** (Two side-by-side panels):
       - **What Increases Risk (Watch Out)** (Red cards): Up to 3 real weather/soil/price/crop reasons pushing risk up, with formatted units (`mm`, `°C`, `₹/q`, `MJ/m²`, `%`) and practical tips.
       - **What Protects Your Crop (Strengths)** (Green cards): Up to 3 reasons protecting your crop (e.g., 10-year local average in `q/acre`, farm size alignment, favorable monsoon temperature).
       - *Note*: Internal dataset bookkeeping columns (like `year`, `season`, `historical_baseline_end_year`) are filtered out so farmers only see useful, actionable reasons.
     - **Better Crop Options for Your Farm**:
       - Compares **Your Selected Crop** side-by-side against **Better Option #1** and **Better Option #2** (chosen by the ML model across all 12 crops for lower risk or higher income), showing yield, expected income (`+₹` / `-₹` difference), risk level, and a **Compare in Simulator** button that opens `/simulator?crop=<name>`.
     - **More Planning Tools for Your Farm**:
       - 5 quick-navigation cards linking directly to Income Goal, Crop Mix, Weather Check, Farm Plan, and Crop Simulator.

---

### Page 3: Crop Simulator (`simulator.html` — `/simulator`)
- **Purpose**: Lets a farmer test "What if I grow a different crop, on different soil, with different rainfall/temperature, or on more/less land?"
- **What is shown on screen**:
  - **Active Farm Details Bar**.
  - **5 Interactive Controls**: `Change Crop`, `Change Soil`, `Test Rainfall (mm)`, `Test Temperature (°C)`, `Test Land Size (Acres)` + **Compare Plans** button.
  - **Side-by-Side Comparison Card**: `Your Current Plan` **VS** `New Test Plan` (showing crop, soil, yield in `q/acre`, expected income `₹`, and risk level).
  - **3 Difference Boxes**:
    - **Yield Difference** (`+` / `-` quintals/acre and `%` change)
    - **Income Difference** (`+₹` / `-₹` and `%` change, green if profitable, red if lower)
    - **Risk Difference** (`-`% green if safer, `+`% red if riskier)

---

### Page 4: Income Goal (`target-path.html` — `/target-path`)
- **Purpose**: If a farmer has a financial goal (for example, ₹4,00,000 for the season) and their current crop falls short, this page finds realistic, model-tested ways to close the gap.
- **What is shown on screen**:
  - **Active Farm Details Bar**.
  - **Your Income Goal Strip**: Number input + Quick Goal pills (`₹2.5L`, `₹4.0L`, `₹6.0L`, `+25% Goal`, `+50% Goal`).
  - **Goal Progress Bar**: Shows `%` of goal achieved, `Current Expected Income`, and either `Shortfall from Goal` or `Extra Above Goal`.
  - **Best Ways to Reach Your Goal (Up to 5 Ranked Pathway Cards)**:
    - Evaluates **Crop Switch**, **Climate Adaptation** (+20% moisture conservation), **Plot Adaptation** (different soil plot), and **Integrated Strategy** (best crop + water conservation).
    - Each card shows category badge, `✓ Goal Reached` / `✕ Goal Not Reached`, before → after revenue (`₹X → ₹Y` with `+₹Gain`), Yield, Remaining Gap, Risk Profile, Risk Delta, and numbered **Action Steps**.

---

### Page 5: Crop Mix (`portfolio.html` — `/portfolio`)
- **Purpose**: Instead of risking 100% of land on a single crop, this page divides the farmer's land across 2 to 3 crops to balance steady earnings and lower weather/market risk.
- **What is shown on screen**:
  - **Active Farm Details Bar** & **Your Income Goal Strip**.
  - **Controls Card**:
    - **Land Size (Acres)** input
    - **How Would You Like to Plan?** radio buttons:
      1. **Safe & Steady (Low Risk)** — max 45% in any single crop, prioritizes lowest-risk crops and stops chasing risky extra income once your goal is met.
      2. **Balanced (Good Income & Safety)** — max 60% in any single crop, balances target achievement and diversification across 2–3 crops.
      3. **Maximum Profit** — up to 80% in top-earning crop + 20% secondary crop to maximize income.
    - **Find Best Crop Mix** button (also auto-updates whenever preference or area changes).
  - **Summary Cards**: **Total Expected Income** (with Goal Met/Gap badge) and **Combined Risk Score** (reduced via diversification).
  - **How to Divide Your Land (Stacked Allocation Bar & Color Legend)**: Visual bar showing each crop's `%` share, acres, and expected revenue.
  - **Detailed Crop Breakdown Table**: Crop, Land Share (Acres & `%`), Expected Yield, Income/Acre, Total Income `₹`, Risk Level, and Income Share `%`.
  - **Compare Different Farming Plans (4 Cards)**: Compares `Conservative Safety Plan`, `Balanced Optimal Plan`, `Maximum Revenue Plan`, and `100% <Current Crop> Monoculture` side by side.

---

### Page 6: Weather Check (`survival.html` — `/survival`)
- **Purpose**: Checks whether a farm plan still achieves the farmer's income goal under extreme weather conditions.
- **What is shown on screen**:
  - **Active Farm Details Bar**, **Your Income Goal Strip**, and **Check Weather Safety** button.
  - **Overall Weather Safety Score (Circular SVG Meter)**: Score from `0` to `100` (`STRONG` ≥ 70, `MODERATE` 40–69, `VULNERABLE` < 40) + `X of 7 Scenarios Passed`.
  - **Income Summary Card**: `Best Weather Income`, `Worst Weather Income`, `Average Weather Income`, `Income Difference Range`.
  - **Minimum Yield & Safe Weather Limits Callout**:
    - Calculates the exact **Minimum Yield Needed to Meet Goal** (`target_revenue / (area × MSP)` in `q/acre` and `kg/ha`).
    - Automatically tests rainfall drops (`0.9x` down to `0.4x`) and temperature rises (`+1.5°C` to `+4.5°C`) to report tipping points.
  - **7 Weather Condition Cards**:
    1. Normal Baseline Season
    2. Rainfall Deficit / Drought Stress (`-35%` rainfall)
    3. Excess Rainfall / Waterlogging (`+35%` rainfall)
    4. Temperature Heat Stress (`+2.5°C`)
    5. Cool Season / Radiation Deficit (`-2.5°C`)
    6. Combined Climate Stress (`-30%` rainfall + `+2.5°C` heat)
    7. Severe Flood & Heat Surge (`+45%` rainfall + `+3.5°C` heat)

---

### Page 7: Farm Plan (`strategy.html` — `/strategy`)
- **Purpose**: Combines everything into one executive summary page.
- **What is shown on screen**:
  - **Active Farm Details Bar**, **Your Income Goal Strip**, and **Update Full Farm Plan** button.
  - Automatically runs any missing analysis (`Income Goal`, `Crop Mix`, `Weather Check`) in parallel and displays:
    - **4 Hero KPI Cards**: `Current Expected Income`, `Your Income Goal`, `Total Expected Income` (Optimal Crop Mix), and `Overall Weather Safety Score` (across 7 weather conditions).
    - **Recommended Crop Mix for Your Land** & **Best Next Step** summary box.
    - **Quick Drill-Down Cards** to inspect details on `/target-path`, `/portfolio`, or `/survival`.

---

### Page 8: History (`history.html` — `/history`)
- **Purpose**: Shows every farm prediction saved to the logged-in farmer's account.
- **What is shown on screen**:
  - **Refresh History** and **New Farm Check** buttons.
  - **Table Columns**: `Date & Time`, `Location`, `Crop & Soil`, `Land Size`, `Yield (q/acre)`, `Expected ₹`, `Risk Score`, `Risk Level` badge.

---

### Page 9: Accuracy (`audit.html` — `/audit`)
- **Purpose**: Transparency page proving how accurate the predictions are on historical Indian crop data.
- **What is shown on screen**:
  - **4 Summary KPI Cards**: `Training Period` (`2013-2022` — 47,345 samples), `Validation / Test Split` (`2023` — 5,611 / `2024` — 5,229), `Best Risk Classifier` (`Random Forest`), `Best Yield Regressor` (`LightGBM Regressor`).
  - **Crop Risk Prediction Accuracy Table**: Compares Logistic Regression, Decision Tree, Random Forest, and LightGBM on Accuracy, Precision, Recall, F1-Score, ROC-AUC, PR-AUC, and Error/Brier Score.
  - **Crop Yield Prediction Accuracy Table**: Compares Ridge Regression, Decision Tree Regressor, Random Forest Regressor, and LightGBM Regressor (`R² = 0.981` on validation).
  - **2024 Real-World Test Results Cards**: Shows held-out 2024 test MAE (`977.9 kg/ha`), RMSE (`2,670.1 kg/ha`), and `R²` (`0.9802`).
  - **Verified Pre-Sowing Data Guarantee**: Explains that no post-harvest columns were leaked into training.

---

## 5. Module Connection Map (How Frontend & Backend Modules Connect)

```mermaid
flowchart LR
    subgraph Frontend["Frontend (Browser)"]
        HTML["9 HTML Pages<br/>(login, index, simulator, target-path,<br/>portfolio, survival, strategy, history, audit)"]
        APPJS["Frontend/js/app.js<br/>(Routing, Auth Check, State, API Calls)"]
        CHARTS["Frontend/js/charts.js<br/>(SVG Gauges & Bars)"]
        I18N["Frontend/js/i18n.js<br/>(EN / MR / HI Translations)"]
    end

    subgraph FlaskGateway["Backend Web Server"]
        FLASK["Backend/app.py<br/>(Page Routes + REST API + Session Cookies)"]
        AUTH["Backend/auth.py<br/>(Users & History JSON CRUD)"]
        CFG["Backend/config.py<br/>(Paths, 12 Crops, 4 Soils)"]
    end

    subgraph Engines["Backend Analytical & ML Modules"]
        PRED["Backend/predictor.py<br/>(32-Feature Builder, ML Inference,<br/>Farmer Risk Reasons, Alternatives)"]
        SCEN["Backend/scenario_engine.py<br/>(Plan Validator & Scenario Runner)"]
        TP["Backend/target_path.py<br/>(Income Goal Pathways)"]
        PORT["Backend/portfolio_optimizer.py<br/>(Multi-Crop Land Splitter)"]
        SURV["Backend/survival_simulator.py<br/>(7-Scenario Weather Stress Test)"]
    end

    subgraph Storage["Models & Persistent Data"]
        MODELS[("Backend/models/*.joblib & .json")]
        DATA[("Backend/data/users.json & history.json")]
    end

    HTML --> APPJS
    APPJS --> CHARTS
    APPJS --> I18N
    APPJS <-->|"HTTP + JSON + Cookies"| FLASK

    FLASK --> AUTH
    FLASK --> PRED
    FLASK --> TP
    FLASK --> PORT
    FLASK --> SURV

    TP --> SCEN
    SURV --> SCEN
    PORT --> SCEN
    PORT --> PRED
    SCEN --> PRED
    TP --> PRED
    SURV --> PRED

    AUTH <--> DATA
    PRED --> MODELS
    AUTH & PRED & TP & PORT & SURV --> CFG
```

### Detailed Module-by-Module Connection Table

| Module | Connects To / Calls | Called By | Responsibility |
| :--- | :--- | :--- | :--- |
| **`Frontend/js/app.js`** | `charts.js`, `i18n.js`, all `/api/*` endpoints, `localStorage` | All 9 `.html` pages | Auth guard, cascading State→District dropdowns, form handling, saving `AppState`, rendering results |
| **`Frontend/js/charts.js`** | `i18n.js` (`getTranslation`) | `app.js` | Draws SVG Risk Gauge, Goal Progress Bar, Land Allocation Stacked Bar, and Weather Safety Meter |
| **`Frontend/js/i18n.js`** | `localStorage` (`agrisampada_lang`) | All `.html` pages, `app.js`, `charts.js` | Translates `data-i18n` elements across English, Marathi, and Hindi |
| **`Backend/app.py`** | `config`, `auth`, `predictor`, `scenario_engine`, `target_path`, `portfolio_optimizer`, `survival_simulator` | Browser (`app.js`) | Serves protected HTML pages (redirects to `/login` if not logged in) and exposes all REST APIs |
| **`Backend/auth.py`** | `config.py`, `werkzeug.security`, `users.json`, `history.json` | `app.py` | Hashes passwords (`generate_password_hash`), verifies login, reads/writes user prediction history |
| **`Backend/config.py`** | OS filesystem paths | All Backend modules | Defines `MODELS_DIR`, `DATA_DIR`, `FRONTEND_DIR`, `SUPPORTED_CROPS` (12), `SUPPORTED_SOILS` (4), `LEAKAGE_EXCLUSIONS` |
| **`Backend/predictor.py`** | `config.py`, `Backend/models/*.joblib`, `evaluation_metrics.json` | `app.py`, `scenario_engine.py`, `target_path.py`, `portfolio_optimizer.py`, `survival_simulator.py` | Loads `.joblib` artifacts once (`_ARTIFACTS` cache); builds 32-feature rows; runs `risk_classifier` + `yield_regressor`; formats farmer-friendly SHAP reasons; finds 2 alternative crops; runs crop simulations |
| **`Backend/scenario_engine.py`** | `config.py`, `predictor.py` | `app.py`, `target_path.py`, `portfolio_optimizer.py`, `survival_simulator.py` | Validates farm inputs (`validate_farm_plan`), extracts weather overrides, creates modified plans, and runs `predict_single_crop` consistently |
| **`Backend/target_path.py`** | `config.py`, `predictor.py`, `scenario_engine.py` | `app.py` (`/api/target-path`) | Evaluates crop switches, `+20%` moisture management, soil plot changes, and combined options; ranks top 5 pathways |
| **`Backend/portfolio_optimizer.py`** | `config.py`, `predictor.py`, `scenario_engine.py` | `app.py` (`/api/portfolio-optimize`) | Evaluates all 12 crops per acre; searches 2-crop & 3-crop splits under concentration caps (`45%`/`60%`/`80%`) and HHI risk reduction; builds 4 comparison plans |
| **`Backend/survival_simulator.py`** | `config.py`, `predictor.py`, `scenario_engine.py` | `app.py` (`/api/survival-test`) | Runs 7 weather stress tests via `simulate_scenario()`, calculates break-even yield (`target / (area × MSP)`), searches rainfall & temperature tipping points |
| **`Backend/train_models.py`** | `config.py`, `Datasets/model_train_2013_2022.csv`, `model_validation_2023.csv`, `model_test_2024.csv` | Standalone CLI (offline training) | Trains & benchmarks all classifiers and regressors chronologically with strict zero-leakage and saves `Backend/models/*` |

---

## 6. How Predictions & Calculations Work Internally

### Step 1: Turning 5 Simple Farmer Inputs into 32 Model Features (`predictor.py`)
A farmer only needs to select **State, District, Crop, Soil Type, and Acres**. Behind the scenes, `_build_feature_row()` looks up `baseline_lookup.joblib` (precomputed from `2013–2022` training records) to automatically fill all **32 features**:
- **Farm Info**: `state`, `district`, `crop`, `soil_type`, `area_ha` (`acres × 0.404686`), `year`, `season`.
- **Soil Composition**: `clayey_fraction`, `clayey_skeletal_fraction`, `loamy_fraction`, `sandy_fraction`.
- **Annual & Monsoon Weather (14 features)**: Annual & monsoon rainfall (`mm`), mean/max/min temperatures (`°C`), humidity (`%`), wind speed (`m/s`), solar radiation (`MJ/m²`).
- **Historical & Market Benchmarks**: 10-year district average yield (`kg/ha` and `q/acre`), baseline year counts, government `support_price_rs_per_quintal`, and `support_price_type` (`MSP` or `FRP`).

### Step 2: Running the Two Core ML Models
1. **Harvest Prediction (`yield_regressor.joblib` — LightGBM Regressor)**:
   - Predicts yield in `kg/ha` (minimum floor `50 kg/ha`).
   - Converts to Indian farmer units: `yield_q_acre = yield_kg_ha / 247.105` and `total_yield_quintals = yield_q_acre × area_acres`.
   - Calculates **Expected Income**: `expected_amount_rs = total_yield_quintals × support_price`.
2. **Risk Prediction (`risk_classifier.joblib` — Calibrated Random Forest)**:
   - Outputs `p_success` (probability that actual revenue meets or exceeds historical target revenue).
   - `risk_score = (1 - p_success) × 100` (`< 35%` LOW, `35–65%` MEDIUM, `> 65%` HIGH).
   - Calculates **Safe Expected Income**: `risk_adjusted_amount_rs = expected_amount_rs × p_success`.

### Step 3: Explaining Risk Reasons Simply (`_explain_risk` & `_format_farmer_shap_entry`)
- Uses `TreeExplainer` (`explainer.joblib`) to see which inputs pushed `p_success` up (green protection cards) or down (red risk cards).
- Filters out internal dataset metadata (`year`, `season`, `historical_baseline_start_year`, `historical_baseline_end_year`, `historical_baseline_year_count`, `support_price_type`) and deduplicates `kg/ha` vs `q/acre` baseline yield so farmers only see clear, unit-formatted, practical explanations.

---

## 7. Complete REST API Endpoints (`Backend/app.py`)

| Endpoint | Method | Purpose | Connected Module |
| :--- | :---: | :--- | :--- |
| `/`, `/login`, `/dashboard`, `/simulator`, `/target-path`, `/portfolio`, `/survival`, `/strategy`, `/history`, `/audit` | `GET` | Serves webpages (enforces session auth gate) | `app.py` → `Frontend/*.html` |
| `/api/auth/register` | `POST` | Creates new farmer account & logs in | `auth.register_user()` |
| `/api/auth/login` | `POST` | Verifies password & creates session cookie | `auth.authenticate_user()` |
| `/api/auth/logout` | `POST` | Destroys session cookie | `app.py` |
| `/api/auth/me` | `GET` | Checks whether user is logged in | `auth.get_user_by_id()` |
| `/api/meta/options` | `GET` | Returns states, districts, 12 crops, 4 soils | `predictor.get_options()` |
| `/api/meta/climate-defaults` | `GET` | Returns district historical weather & soil normals | `predictor.get_district_climate_defaults()` |
| `/api/predict` | `POST` | Runs full prediction, risk reasons, 2 alternatives + saves to user history | `predictor.predict_farm_flow()`, `auth.add_prediction_history()` |
| `/api/simulate` | `POST` | Compares Current Plan vs New Plan deltas | `predictor.simulate_crop_plan()` |
| `/api/target-path` | `POST` | Generates ranked pathways toward income goal | `target_path.evaluate_target_paths()` |
| `/api/portfolio-optimize` | `POST` | Computes optimal 2–3 crop acreage mix & 4 plans | `portfolio_optimizer.optimize_crop_portfolio()` |
| `/api/survival-test` | `POST` | Runs 7 weather shock scenarios & tolerance thresholds | `survival_simulator.evaluate_survival_scenarios()` |
| `/api/history` | `GET` | Fetches logged-in farmer's past predictions | `auth.get_prediction_history()` |
| `/api/metrics` | `GET` | Returns model validation & 2024 test benchmarks | `evaluation_metrics.json` |

---

## 8. How to Run the Project Locally

1. **Install dependencies** (Python 3.10–3.13):
   ```bash
   pip install -r requirements.txt
   ```
2. **Set a session secret** in the same terminal:
   ```powershell
   $env:SECRET_KEY = (python -c "import secrets; print(secrets.token_hex(32))")
   ```
   For Bash, use `export SECRET_KEY="$(python -c 'import secrets; print(secrets.token_hex(32))')"`.
3. **Start the server**:
   ```bash
   python Backend/app.py
   ```
4. **Open in browser**:
   - Visit `http://127.0.0.1:5000`
   - Register a new farmer account on the login page to access the full multi-page platform.
   - Account and prediction-history JSON files are created locally and must not be committed or shared.
