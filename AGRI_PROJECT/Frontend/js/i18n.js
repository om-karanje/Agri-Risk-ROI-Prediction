/**
 * AgriSampada - Multilingual Internationalization (i18n) Engine
 * Full UI translations for English, Marathi (मराठी), and Hindi (हिंदी).
 */

const TRANSLATIONS = {
  en: {
    // Nav & Header
    brand_name: "AgriSampada",
    brand_tagline: "Smart Crop Risk, Yield & Revenue Platform",
    nav_dashboard: "Dashboard",
    nav_simulator: "Crop Simulator",
    nav_target_path: "Income Goal",
    nav_portfolio: "Crop Mix",
    nav_survival: "Weather Check",
    nav_strategy: "Farm Plan",
    nav_history: "History",
    nav_audit: "Accuracy",
    ctx_active_farm: "Active Farm Details",
    ctx_change_plan: "Change Farm Details",
    ctx_load_run: "Apply & Check Results",
    ctx_prompt: "Select or confirm your farm details below to see results:",
    next_steps_title: "More Planning Tools for Your Farm",
    next_steps_subtitle: "Use your farm details on these pages to increase income and reduce weather risk",
    btn_refresh_history: "Refresh History",
    btn_new_prediction: "New Farm Check",
    audit_test_title: "2024 Real-World Test Results",
    btn_login: "Login / Register",
    btn_logout: "Logout",
    welcome_farmer: "Welcome, Farmer",
    guest_user: "Farmer (Guest Mode)",

    // Hero Section
    hero_title: "Smart Crop & Income Guide",
    hero_subtitle: "Check expected crop yield, government support income, weather risks, and better crop choices for your farm.",
    stat_records: "67,000+ Farm Records",
    stat_accuracy: "Reliable Risk Check",
    stat_crops: "12 Major Indian Crops",
    stat_leakage: "Verified Farm Data",

    // Farm Input Form
    card_inputs_title: "Enter Your Farm & Crop Details",
    card_inputs_subtitle: "Select your state, district, crop, and land size to check expected yield and risk",
    lbl_state: "State",
    select_state_ph: "Select State...",
    lbl_district: "District",
    select_district_ph: "Select District...",
    lbl_crop: "Crop to Grow",
    select_crop_ph: "Select Crop...",
    lbl_soil: "Soil Type",
    select_soil_ph: "Select Soil Type...",
    lbl_area: "Land Size (Acres)",
    quick_area: "Quick:",
    acres_1: "1 Acre",
    acres_2_5: "2.5 Acres",
    acres_5: "5 Acres",
    acres_10: "10 Acres",
    climate_toggle: "Weather Adjustments (Optional)",
    lbl_rainfall: "Expected Rainfall (mm)",
    lbl_temp: "Average Temperature (°C)",
    btn_predict: "Check Yield, Income & Risk",
    btn_predicting: "Checking your farm plan...",

    // Prediction Results
    results_title: "Your Farm Estimate",
    results_subtitle: "Expected harvest, income, and risk based on your district records",
    card_yield_title: "Expected Harvest",
    yield_unit_q_acre: "q / acre",
    lbl_total_yield: "Total Harvest:",
    quintals: "Quintals",
    lbl_metric_yield: "Per Hectare:",
    kg_ha: "kg/ha",

    card_revenue_title: "Expected Income (₹)",
    lbl_msp_rate: "Govt. Support Rate:",
    per_quintal: "/ quintal",
    lbl_risk_adjusted: "Safe Expected Income:",

    card_risk_title: "Crop Risk Score",
    lbl_success_prob: "Chance of Good Harvest:",
    lbl_risk_prob: "Chance of Loss / Risk:",
    risk_low: "LOW RISK",
    risk_medium: "MEDIUM RISK",
    risk_high: "HIGH RISK",

    // Risk Factors (Plain Language for Farmers)
    shap_title: "Why Is Your Crop Risk High or Low?",
    shap_subtitle: "Key weather, soil, and price reasons affecting your crop this season",
    shap_increasing_title: "What Increases Risk (Watch Out)",
    shap_reducing_title: "What Protects Your Crop (Strengths)",
    shap_empty_inc: "No major risk factors found for your farm conditions.",
    shap_empty_red: "Government support price provides a steady income safety net.",

    // Alternative Crops
    alt_title: "Better Crop Options for Your Farm",
    alt_subtitle: "Other crops tested for your soil and weather that offer safer returns or higher income",
    current_crop_label: "Your Selected Crop",
    alt_1_label: "Better Option #1",
    alt_2_label: "Better Option #2",
    lbl_alt_yield: "Yield:",
    lbl_alt_revenue: "Expected Income:",
    lbl_alt_risk: "Risk Level:",
    badge_lower_risk: "Lower Risk",
    badge_higher_rev: "Higher Income",
    btn_apply_simulator: "Compare in Simulator",

    // Simulator
    sim_title: "Try Another Crop Plan",
    sim_subtitle: "See how changing your crop, soil, rainfall, temperature, or land size affects your harvest and income",
    sim_col_current: "Your Current Plan",
    sim_col_new: "New Test Plan",
    lbl_sim_crop: "Change Crop",
    lbl_sim_soil: "Change Soil",
    lbl_sim_rain: "Test Rainfall (mm)",
    lbl_sim_temp: "Test Temperature (°C)",
    lbl_sim_area: "Test Land Size (Acres)",
    btn_simulate: "Compare Plans",
    sim_results_title: "Plan Comparison (Current vs New)",
    diff_yield: "Yield Difference:",
    diff_revenue: "Income Difference:",
    diff_risk: "Risk Difference:",
    verdict_safer: "✓ New Plan is Safer",
    verdict_riskier: "⚠ New Plan carries Higher Risk",
    verdict_profitable: "✓ Income Increases",
    verdict_loss: "⚠ Income Decreases",

    // History
    history_title: "Your Saved Farm Checks",
    history_subtitle: "Past yield, income, and risk checks saved to your account",
    th_date: "Date & Time",
    th_location: "Location",
    th_crop: "Crop & Soil",
    th_area: "Land Size",
    th_yield: "Yield (q/acre)",
    th_revenue: "Expected ₹",
    th_risk: "Risk Score",
    th_status: "Risk Level",
    history_empty: "No saved farm checks yet. Check a crop plan on the Dashboard to save it here.",
    history_login_prompt: "Please login or register to save and view your farm history.",

    // Audit & Metrics
    audit_title: "How Accurate Are These Predictions?",
    audit_subtitle: "Tested on real 2013–2024 Indian district crop and weather records",
    audit_cls_title: "Crop Risk Prediction Accuracy",
    th_model: "Prediction Method",
    th_acc: "Accuracy",
    th_prec: "Precision",
    th_rec: "Recall",
    th_f1: "F1-Score",
    th_roc_auc: "ROC-AUC",
    th_pr_auc: "PR-AUC",
    th_brier: "Error Score",
    audit_reg_title: "Crop Yield Prediction Accuracy",
    th_mae: "Avg Error (kg/ha)",
    th_rmse: "RMSE (kg/ha)",
    th_r2: "Accuracy (R²)",
    audit_leakage_note: "Verified Data Rule: Predictions use only pre-sowing soil, weather, MSP rates, and past district records — never future harvest data.",

    // Auth Modal
    modal_title_login: "Farmer Login",
    modal_title_reg: "Farmer Registration",
    tab_login: "Login",
    tab_register: "Register",
    lbl_auth_name: "Full Name",
    lbl_auth_phone: "Phone Number or Email",
    lbl_auth_password: "Password",
    lbl_auth_state: "State (Optional)",
    lbl_auth_district: "District (Optional)",
    btn_submit_login: "Sign In",
    btn_submit_reg: "Create Farmer Account",
    auth_success_login: "Logged in successfully!",
    auth_success_reg: "Account created and logged in!",
    auth_subheading_login: "Access your farm intelligence dashboard",
    auth_subheading_reg: "Join AgriSampada for personalized decision support",
    auth_switch_to_reg_prompt: "Don't have an account?",
    auth_switch_to_reg_link: "Register here",
    auth_switch_to_login_prompt: "Already have an account?",
    auth_switch_to_login_link: "Sign in here",
    auth_demo_hint: "💡 Demo Farmer: ramesh.farmer@example.com / SecurePassword123 or create a new account",

    // Soil Names
    "Loamy": "Loamy (काळी/गाळाची)",
    "Clayey": "Clayey (चिकनमाती)",
    "Sandy": "Sandy (रेताड)",
    "Clayey skeletal": "Clayey Skeletal (मुरुमाड)",

    // Decision Center & Planning Tools
    decision_center_title: "Smart Farm Planning Tools",
    decision_center_subtitle: "Simple tools to reach your income goal, pick the best crop mix, and check weather safety",
    tab_target_path: "How to Reach Your Income Goal",
    tab_portfolio: "Best Crop Mix for Your Land",
    tab_survival: "Weather & Shock Safety Check",
    tab_strategy: "Your Complete Farm Plan",

    // Target Path
    target_revenue_lbl: "Your Income Goal (₹)",
    current_revenue_lbl: "Current Expected Income",
    target_gap_lbl: "Shortfall from Goal",
    target_surplus_lbl: "Extra Above Goal",
    target_achieved_badge: "✓ Goal Reached",
    target_missed_badge: "✕ Goal Not Reached",
    recommended_path: "Best Ways to Reach Your Goal",
    revenue_gain: "Extra Income:",
    remaining_gap: "Remaining Gap:",
    btn_calc_path: "Find Best Ways",
    target_path_quick_title: "Quick Goal:",
    target_current_plus_25: "+25% Goal",
    target_current_plus_50: "+50% Goal",
    target_current_plus_100: "2x Goal",

    // Portfolio Optimizer
    portfolio_title: "Best Crop Mix for Your Land",
    portfolio_subtitle: "Divide your land across multiple crops to earn steady income and reduce weather risk",
    risk_preference: "How Would You Like to Plan?",
    pref_conservative: "Safe & Steady (Low Risk)",
    pref_balanced: "Balanced (Good Income & Safety)",
    pref_aggressive: "Maximum Profit",
    expected_portfolio_revenue: "Total Expected Income",
    portfolio_risk: "Combined Risk Score",
    land_allocation: "How to Divide Your Land",
    btn_optimize: "Find Best Crop Mix",
    comparison_plans_title: "Compare Different Farming Plans",
    th_crop_name: "Crop",
    th_alloc_area: "Land Share",
    th_yield_per_acre: "Expected Yield",
    th_rev_per_acre: "Income / Acre",
    th_total_crop_rev: "Total Income ₹",
    th_risk_rating: "Risk Level",
    th_rev_contrib: "Income Share",

    // Survival Simulator
    survival_title: "Weather & Shock Safety Check",
    survival_subtitle: "Check if your crop income stays safe during drought, heavy rain, heatwaves, or cold weather",
    financial_resilience: "Overall Weather Safety Score",
    scenarios_passed: "Weather Conditions Passed:",
    tolerance_title: "Minimum Yield & Safe Weather Limits",
    min_required_yield: "Minimum Yield Needed to Meet Goal:",
    best_case: "Best Weather Income:",
    worst_case: "Worst Weather Income:",
    average_revenue: "Average Weather Income:",
    revenue_range: "Income Difference Range:",
    btn_run_survival: "Check Weather Safety",

    // Final Farm Strategy
    strategy_title: "Your Complete Farm Action Plan",
    strategy_subtitle: "All-in-one summary of your expected income, best crop mix, and weather safety",
    strategy_rec_alloc: "Recommended Crop Mix for Your Land:",
    strategy_disclaimer: "Estimated guidance based on past Indian district crop and weather records. Actual yields may vary with local farm care and market prices."
  },

  mr: {
    // Nav & Header
    brand_name: "ॲग्रीसंपदा",
    brand_tagline: "स्मार्ट पीक जोखीम, उत्पादन आणि महसूल अंदाज प्लॅटफॉर्म",
    nav_dashboard: "डॅशबोर्ड",
    nav_simulator: "पीक तुलना",
    nav_target_path: "उत्पन्न ध्येय",
    nav_portfolio: "पीक वाटप",
    nav_survival: "हवामान सुरक्षा",
    nav_strategy: "एकूण योजना",
    nav_history: "इतिहास",
    nav_audit: "अचूकता",
    ctx_active_farm: "सक्रिय शेती तपशील",
    ctx_change_plan: "शेती माहिती बदला",
    ctx_load_run: "लागू करा आणि निकाल पहा",
    ctx_prompt: "निकाल पाहण्यासाठी खाली आपल्या शेतीची माहिती निवडा किंवा तपासा:",
    next_steps_title: "तुमच्या शेतीसाठी आणखी नियोजन साधने",
    next_steps_subtitle: "उत्पन्न वाढवण्यासाठी आणि हवामान जोखीम कमी करण्यासाठी पुढील पाने वापरा",
    btn_refresh_history: "इतिहास ताजा करा",
    btn_new_prediction: "नवीन तपासणी",
    audit_test_title: "२०२४ मधील प्रत्यक्ष चाचणी निकाल",
    btn_login: "लॉगिन / नोंदणी",
    btn_logout: "लॉगआउट",
    welcome_farmer: "स्वागत आहे, शेतकरी",
    guest_user: "शेतकरी (अतिथी मोड)",

    // Hero Section
    hero_title: "शेतकऱ्यांसाठी सोपे पीक व उत्पन्न मार्गदर्शन",
    hero_subtitle: "तुमच्या शेतातील अपेक्षित उत्पादन, हमीभाव उत्पन्न, हवामान धोका आणि अधिक फायदेशीर पीक पर्याय सहज जाणून घ्या.",
    stat_records: "६७,०००+ शेती नोंदी",
    stat_accuracy: "विश्वसनीय जोखीम तपासणी",
    stat_crops: "१२ प्रमुख भारतीय पिके",
    stat_leakage: "तपासलेली शेती माहिती",

    // Farm Input Form
    card_inputs_title: "शेती आणि पिकाचे तपशील भरा",
    card_inputs_subtitle: "अचूक अंदाजासाठी आपल्या शेताची माहिती प्रविष्ट करा",
    lbl_state: "राज्य",
    select_state_ph: "राज्य निवडा...",
    lbl_district: "जिल्हा",
    select_district_ph: "जिल्हा निवडा...",
    lbl_crop: "पिकवायचे पीक",
    select_crop_ph: "पीक निवडा...",
    lbl_soil: "जमिनीचा प्रकार (मृदा)",
    select_soil_ph: "मातीचा प्रकार निवडा...",
    lbl_area: "शेती क्षेत्र (एकर)",
    quick_area: "त्वरित:",
    acres_1: "१ एकर",
    acres_2_5: "२.५ एकर",
    acres_5: "५ एकर",
    acres_10: "१० एकर",
    climate_toggle: "हवामान आणि पर्जन्य बदल (पर्यायी)",
    lbl_rainfall: "वार्षिक पाऊस (मिमी)",
    lbl_temp: "सरासरी तापमान (°C)",
    btn_predict: "उत्पादन, उत्पन्न व जोखीम अंदाज काढा",
    btn_predicting: "अंदाज काढत आहे...",

    // Prediction Results
    results_title: "शेती विश्लेषण व अंदाज निकाल",
    results_subtitle: "प्रशिक्षित एमएल मॉडेल्सद्वारे काढलेले प्रत्यक्ष निकाल",
    card_yield_title: "अपेक्षित पीक उत्पादन",
    yield_unit_q_acre: "क्विंटल / एकर",
    lbl_total_yield: "एकूण उत्पादन:",
    quintals: "क्विंटल",
    lbl_metric_yield: "मेट्रिक प्रमाण:",
    kg_ha: "किलो/हेक्टर",

    card_revenue_title: "अपेक्षित रक्कम (₹)",
    lbl_msp_rate: "हमीभाव (MSP) दर:",
    per_quintal: "/ क्विंटल",
    lbl_risk_adjusted: "जोखीम-समायोजित अपेक्षित उत्पन्न:",

    card_risk_title: "पीक जोखीम गुण",
    lbl_success_prob: "चांगले पीक येण्याची शक्यता:",
    lbl_risk_prob: "नुकसानीचा / जोखमीचा धोका:",
    risk_low: "कमी जोखीम",
    risk_medium: "मध्यम जोखीम",
    risk_high: "जास्त जोखीम",

    // Risk Factors (Plain Language)
    shap_title: "पीक जोखीम का कमी किंवा जास्त आहे?",
    shap_subtitle: "तुमच्या पिकावर परिणाम करणारी हवामान, माती आणि बाजारभावाची प्रमुख कारणे",
    shap_increasing_title: "जोखीम वाढवणारी कारणे (काळजी घ्या)",
    shap_reducing_title: "पिकाला संरक्षण देणारी कारणे (मजबूत बाजू)",
    shap_empty_inc: "सध्याच्या परिस्थितीत मोठे धोके आढळले नाहीत.",
    shap_empty_red: "हमीभाव तुमच्या उत्पन्नाला सुरक्षित आधार देतो.",

    // Alternative Crops
    alt_title: "शिफारस केलेली २ पर्यायी पिके",
    alt_subtitle: "तुमच्या शेतासाठी कमी जोखीम किंवा जास्त उत्पन्न देणारी तपासलेली पिके",
    current_crop_label: "सध्याची योजना",
    alt_1_label: "पर्यायी पीक १",
    alt_2_label: "पर्यायी पीक २",
    lbl_alt_yield: "उत्पादन:",
    lbl_alt_revenue: "अपेक्षित उत्पन्न:",
    lbl_alt_risk: "जोखीम पातळी:",
    badge_lower_risk: "कमी जोखीम",
    badge_higher_rev: "अधिक नफा",
    btn_apply_simulator: "सिम्युलेटरमध्ये तपासा",

    // Simulator
    sim_title: "'दुसरी पीक योजना' सिम्युलेटर",
    sim_subtitle: "पीक, माती किंवा हवामान बदलून वेगवेगळ्या शेती पर्यायांची तुलना करा",
    sim_col_current: "सध्याची योजना",
    sim_col_new: "नवीन प्रस्तावित योजना",
    lbl_sim_crop: "पीक बदला",
    lbl_sim_soil: "माती बदला",
    lbl_sim_rain: "पाऊस बदला (मिमी)",
    lbl_sim_temp: "तापमान बदला (°C)",
    lbl_sim_area: "क्षेत्र बदला (एकर)",
    btn_simulate: "तुलना करा आणि निकाल पाहा",
    sim_results_title: "योजना तुलना (सध्याची वि. नवीन योजना)",
    diff_yield: "उत्पादनातील फरक:",
    diff_revenue: "उत्पन्नातील फरक:",
    diff_risk: "जोखीम गुणातील फरक:",
    verdict_safer: "✓ नवीन योजना अधिक सुरक्षित आहे",
    verdict_riskier: "⚠ नवीन योजनेत जोखीम जास्त आहे",
    verdict_profitable: "✓ उत्पन्न वाढेल",
    verdict_loss: "⚠ उत्पन्न कमी होईल",

    // History
    history_title: "मागील अंदाजांचा इतिहास",
    history_subtitle: "आपल्या खात्यावर सेव्ह केलेले पूर्वीचे पीक अंदाज",
    th_date: "दिनांक व वेळ",
    th_location: "स्थान",
    th_crop: "पीक व माती",
    th_area: "क्षेत्र",
    th_yield: "उत्पादन (क्विं/एकर)",
    th_revenue: "अपेक्षित ₹",
    th_risk: "जोखीम गुण",
    th_status: "जोखीम स्तर",
    history_empty: "अद्याप कोणताही इतिहास नोंदवलेला नाही. वर अंदाज काढून पहा.",
    history_login_prompt: "इतिहास जतन करण्यासाठी कृपया लॉगिन करा.",

    // Audit & Metrics
    audit_title: "हे अंदाज किती अचूक आहेत?",
    audit_subtitle: "२०१३–२०२४ मधील भारतातील प्रत्यक्ष जिल्हा पीक आणि हवामान नोंदींवर तपासलेले",
    audit_cls_title: "पीक जोखीम अंदाजाची अचूकता",
    th_model: "अंदाज पद्धत",
    th_acc: "अचूकता",
    th_prec: "प्रिसिजन",
    th_rec: "रिकॉल",
    th_f1: "F1-स्कोअर",
    th_roc_auc: "ROC-AUC",
    th_pr_auc: "PR-AUC",
    th_brier: "त्रुटी गुण",
    audit_reg_title: "पीक उत्पादन अंदाजाची अचूकता",
    th_mae: "सरासरी फरक (किलो/हेक्टर)",
    th_rmse: "RMSE (किलो/हेक्टर)",
    th_r2: "अचूकता (R²)",
    audit_leakage_note: "विश्वसनीय नियम: अंदाज फक्त पेरणीपूर्वीची माती, हवामान, हमीभाव आणि मागील जिल्ह्याची आकडेवारी वापरून काढले जातात.",

    // Auth Modal
    modal_title_login: "शेतकरी लॉगिन",
    modal_title_reg: "नवीन शेतकरी नोंदणी",
    tab_login: "लॉगिन",
    tab_register: "नोंदणी",
    lbl_auth_name: "पूर्ण नाव",
    lbl_auth_phone: "मोबाईल नंबर किंवा ईमेल",
    lbl_auth_password: "पासवर्ड",
    lbl_auth_state: "राज्य (पर्यायी)",
    lbl_auth_district: "जिल्हा (पर्यायी)",
    btn_submit_login: "लॉगिन करा",
    btn_submit_reg: "खाते तयार करा",
    auth_success_login: "यशस्वीरित्या लॉगिन झाले!",
    auth_success_reg: "खाते तयार झाले आणि लॉगिन झाले!",
    auth_subheading_login: "तुमच्या शेती डॅशबोर्डमध्ये प्रवेश करा",
    auth_subheading_reg: "वैयक्तिकृत शेती मार्गदर्शनासाठी कृषिसंपदामध्ये सामील व्हा",
    auth_switch_to_reg_prompt: "खाते नाही का?",
    auth_switch_to_reg_link: "येथे नोंदणी करा",
    auth_switch_to_login_prompt: "आधीच खाते आहे?",
    auth_switch_to_login_link: "येथे लॉगिन करा",
    auth_demo_hint: "💡 डेमो शेतकरी: ramesh.farmer@example.com / SecurePassword123 किंवा नवीन खाते तयार करा",

    // Soil Names
    "Loamy": "Loamy (काळी/गाळाची)",
    "Clayey": "Clayey (चिकनमाती)",
    "Sandy": "Sandy (रेताड)",
    "Clayey skeletal": "Clayey Skeletal (मुरुमाड)",

    // Decision Center & Planning Tools
    decision_center_title: "स्मार्ट शेती नियोजन साधने",
    decision_center_subtitle: "उत्पन्नाचे ध्येय गाठणे, योग्य पीक वाटप आणि हवामान सुरक्षितता तपासण्याची सोपी साधने",
    tab_target_path: "उत्पन्नाचे ध्येय कसे गाठावे",
    tab_portfolio: "तुमच्या जमिनीसाठी सर्वोत्तम पीक वाटप",
    tab_survival: "हवामान व संकट सुरक्षा तपासणी",
    tab_strategy: "तुमची संपूर्ण शेती योजना",

    // Target Path
    target_revenue_lbl: "तुमचे उत्पन्न ध्येय (₹)",
    current_revenue_lbl: "सध्याचे अपेक्षित उत्पन्न",
    target_gap_lbl: "ध्येयापेक्षा कमी रक्कम",
    target_surplus_lbl: "ध्येयापेक्षा जास्तीचे उत्पन्न",
    target_achieved_badge: "✓ ध्येय पूर्ण",
    target_missed_badge: "✕ ध्येय अपूर्ण",
    recommended_path: "ध्येय गाठण्याचे सर्वोत्तम मार्ग",
    revenue_gain: "अतिरिक्त उत्पन्न:",
    remaining_gap: "उर्वरित तूट:",
    btn_calc_path: "सर्वोत्तम मार्ग शोधा",
    target_path_quick_title: "झटपट ध्येय निवडा:",
    target_current_plus_25: "+२५% ध्येय",
    target_current_plus_50: "+५०% ध्येय",
    target_current_plus_100: "२ पट ध्येय",

    // Portfolio Optimizer
    portfolio_title: "तुमच्या जमिनीसाठी सर्वोत्तम पीक वाटप",
    portfolio_subtitle: "स्थिर उत्पन्न मिळवण्यासाठी आणि हवामान धोका टाळण्यासाठी जमीन वेगवेगळ्या पिकांमध्ये वाटा",
    risk_preference: "तुम्हाला कसे नियोजन हवे आहे?",
    pref_conservative: "सुरक्षित व स्थिर (कमी जोखीम)",
    pref_balanced: "संतुलित (चांगले उत्पन्न व सुरक्षा)",
    pref_aggressive: "जास्तीत जास्त नफा",
    expected_portfolio_revenue: "एकूण अपेक्षित उत्पन्न",
    portfolio_risk: "एकत्रित जोखीम गुण",
    land_allocation: "जमिनीचे पीकनिहाय वाटप",
    btn_optimize: "सर्वोत्तम पीक वाटप शोधा",
    comparison_plans_title: "विविध शेती योजनांची तुलना",
    th_crop_name: "पीक",
    th_alloc_area: "जमीन हिस्सा",
    th_yield_per_acre: "अपेक्षित उत्पादन",
    th_rev_per_acre: "उत्पन्न / एकर",
    th_total_crop_rev: "एकूण उत्पन्न ₹",
    th_risk_rating: "जोखीम पातळी",
    th_rev_contrib: "उत्पन्न वाटा",

    // Survival Simulator
    survival_title: "हवामान व संकट सुरक्षा तपासणी",
    survival_subtitle: "दुष्काळ, अतिवृष्टी, उष्णता किंवा थंडीमध्ये तुमचे उत्पन्न सुरक्षित राहील का ते तपासा",
    financial_resilience: "एकूण हवामान सुरक्षा गुण",
    scenarios_passed: "सुरक्षित हवामान परिस्थिती:",
    tolerance_title: "किमान उत्पादन आणि सुरक्षित हवामान मर्यादा",
    min_required_yield: "ध्येय गाठण्यासाठी किमान आवश्यक उत्पादन:",
    best_case: "चांगल्या हवामानातील उत्पन्न:",
    worst_case: "खराब हवामानातील उत्पन्न:",
    average_revenue: "सरासरी उत्पन्न:",
    revenue_range: "उत्पन्नातील फरक:",
    btn_run_survival: "हवामान सुरक्षा तपासा",

    // Final Farm Strategy
    strategy_title: "तुमची संपूर्ण शेती कृती योजना",
    strategy_subtitle: "अपेक्षित उत्पन्न, सर्वोत्तम पीक वाटप आणि हवामान सुरक्षिततेचा एकत्रित सारांश",
    strategy_rec_alloc: "तुमच्या जमिनीसाठी शिफारस केलेले पीक वाटप:",
    strategy_disclaimer: "जिल्ह्याच्या मागील पीक आणि हवामान नोंदींवर आधारित अंदाजित मार्गदर्शन. प्रत्यक्ष उत्पादन स्थानिक काळजी आणि बाजार भावावर अवलंबून असते."
  },

  hi: {
    // Nav & Header
    brand_name: "एग्रीसंपदा",
    brand_tagline: "स्मार्ट फसल जोखिम, उपज और आय पूर्वानुमान प्लेटफॉर्म",
    nav_dashboard: "डैशबोर्ड",
    nav_simulator: "फसल तुलना",
    nav_target_path: "आय लक्ष्य",
    nav_portfolio: "फसल मिश्रण",
    nav_survival: "मौसम सुरक्षा",
    nav_strategy: "पूरी योजना",
    nav_history: "इतिहास",
    nav_audit: "सटीकता",
    ctx_active_farm: "सक्रिय खेत विवरण",
    ctx_change_plan: "खेत विवरण बदलें",
    ctx_load_run: "लागू करें और परिणाम देखें",
    ctx_prompt: "परिणाम देखने के लिए नीचे अपने खेत का विवरण चुनें या जांचें:",
    next_steps_title: "आपकी खेती के लिए अन्य योजना उपकरण",
    next_steps_subtitle: "आय बढ़ाने और मौसम का जोखिम कम करने के लिए इन पेजों का उपयोग करें",
    btn_refresh_history: "इतिहास रीफ़्रेश करें",
    btn_new_prediction: "नई जांच",
    audit_test_title: "२०२४ के वास्तविक परीक्षण परिणाम",
    btn_login: "लॉगिन / पंजीकरण",
    btn_logout: "लॉगआउट",
    welcome_farmer: "स्वागत है, किसान भाई",
    guest_user: "किसान (अतिथि मोड)",

    // Hero Section
    hero_title: "किसानों के लिए सरल फसल एवं आय मार्गदर्शक",
    hero_subtitle: "अपने खेत की संभावित उपज, सरकारी समर्थन मूल्य आय, मौसम जोखिम और बेहतर फसल विकल्प आसानी से जानें।",
    stat_records: "६७,०००+ कृषि डेटा",
    stat_accuracy: "विश्वसनीय जोखिम जांच",
    stat_crops: "१२ प्रमुख भारतीय फसलें",
    stat_leakage: "सत्यापित कृषि डेटा",

    // Farm Input Form
    card_inputs_title: "खेत और फसल की जानकारी दर्ज करें",
    card_inputs_subtitle: "सटीक अनुमान प्राप्त करने के लिए अपने खेत का विवरण दें",
    lbl_state: "राज्य",
    select_state_ph: "राज्य चुनें...",
    lbl_district: "जिला",
    select_district_ph: "जिला चुनें...",
    lbl_crop: "बोने योग्य फसल",
    select_crop_ph: "फसल चुनें...",
    lbl_soil: "मिट्टी का प्रकार",
    select_soil_ph: "मिट्टी चुनें...",
    lbl_area: "खेत का क्षेत्रफल (एकड़)",
    quick_area: "त्वरित चयन:",
    acres_1: "१ एकड़",
    acres_2_5: "२.५ एकड़",
    acres_5: "५ एकड़",
    acres_10: "१० एकड़",
    climate_toggle: "मौसम और वर्षा विकल्प (वैकल्पिक)",
    lbl_rainfall: "वार्षिक वर्षा (मिमी)",
    lbl_temp: "औसत तापमान (°C)",
    btn_predict: "उपज, संभावित आय व जोखिम का अनुमान लगाएं",
    btn_predicting: "अनुमान लगाया जा रहा है...",

    // Prediction Results
    results_title: "कृषि विश्लेषण एवं पूर्वानुमान परिणाम",
    results_subtitle: "सत्यापित मशीन लर्निंग मॉडल द्वारा तैयार वास्तविक परिणाम",
    card_yield_title: "अनुमानित फसल उपज",
    yield_unit_q_acre: "क्विंटल / एकड़",
    lbl_total_yield: "कुल संभावित उत्पादन:",
    quintals: "क्विंटल",
    lbl_metric_yield: "मीट्रिक मानक:",
    kg_ha: "किग्रा/हेक्टेयर",

    card_revenue_title: "संभावित आय (₹)",
    lbl_msp_rate: "समर्थन मूल्य (MSP) दर:",
    per_quintal: "/ क्विंटल",
    lbl_risk_adjusted: "जोखिम-समायोजित संभावित आय:",

    card_risk_title: "फसल जोखिम स्कोर",
    lbl_success_prob: "अच्छी फसल की संभावना:",
    lbl_risk_prob: "नुकसान / जोखिम की संभावना:",
    risk_low: "कम जोखिम",
    risk_medium: "मध्यम जोखिम",
    risk_high: "उच्च जोखिम",

    // Risk Factors (Plain Language)
    shap_title: "आपकी फसल में जोखिम कम या ज्यादा क्यों है?",
    shap_subtitle: "इस मौसम में आपकी फसल को प्रभावित करने वाले मुख्य मौसम, मिट्टी और कीमत के कारण",
    shap_increasing_title: "जोखिम बढ़ाने वाले कारण (सावधान रहें)",
    shap_reducing_title: "फसल को बचाने वाले कारण (मजबूत पक्ष)",
    shap_empty_inc: "इन परिस्थितियों में कोई बड़ा जोखिम कारण नहीं मिला।",
    shap_empty_red: "सरकारी समर्थन मूल्य आपकी आय को सुरक्षित आधार देता है।",

    // Alternative Crops
    alt_title: "सुझाई गई २ वैकल्पिक फसलें",
    alt_subtitle: "आपकी वर्तमान स्थिति में कम जोखिम अथवा अधिक लाभ देने वाली फसलें",
    current_crop_label: "वर्तमान योजना",
    alt_1_label: "वैकल्पिक फसल १",
    alt_2_label: "वैकल्पिक फसल २",
    lbl_alt_yield: "उपज:",
    lbl_alt_revenue: "संभावित आय:",
    lbl_alt_risk: "जोखिम स्तर:",
    badge_lower_risk: "कम जोखिम",
    badge_higher_rev: "अधिक आय",
    btn_apply_simulator: "सिम्युलेटर में परखें",

    // Simulator
    sim_title: "'अन्य फसल योजना' सिम्युलेटर",
    sim_subtitle: "फसल, मिट्टी अथवा मौसम बदलकर अपनी कृषि योजना का परीक्षण करें",
    sim_col_current: "वर्तमान योजना",
    sim_col_new: "नई प्रस्तावित योजना",
    lbl_sim_crop: "फसल बदलें",
    lbl_sim_soil: "मिट्टी बदलें",
    lbl_sim_rain: "वर्षा बदलें (मिमी)",
    lbl_sim_temp: "तापमान बदलें (°C)",
    lbl_sim_area: "क्षेत्रफल बदलें (एकड़)",
    btn_simulate: "पुनर्गणना करें और तुलना देखें",
    sim_results_title: "योजनाओं की तुलना (वर्तमान बनाम नई योजना)",
    diff_yield: "उपज में अंतर:",
    diff_revenue: "आय में अंतर:",
    diff_risk: "जोखिम में अंतर:",
    verdict_safer: "✓ नई योजना अधिक सुरक्षित है",
    verdict_riskier: "⚠ नई योजना में अधिक जोखिम है",
    verdict_profitable: "✓ आय में वृद्धि होगी",
    verdict_loss: "⚠ आय में कमी आएगी",

    // History
    history_title: "आपका पूर्वानुमान इतिहास",
    history_subtitle: "प्रोफाइल में सहेजे गए पूर्व कृषि पूर्वानुमान",
    th_date: "दिनांक व समय",
    th_location: "स्थान",
    th_crop: "फसल व मिट्टी",
    th_area: "क्षेत्र",
    th_yield: "उपज (क्विं/एकड़)",
    th_revenue: "संभावित ₹",
    th_risk: "जोखिम स्कोर",
    th_status: "जोखिम स्तर",
    history_empty: "अभी तक कोई इतिहास नहीं है। ऊपर दिए फॉर्म से नया अनुमान निकालें।",
    history_login_prompt: "इतिहास सहेजने और देखने के लिए कृपया लॉगिन करें।",

    // Audit & Metrics
    audit_title: "ये अनुमान कितने सटीक हैं?",
    audit_subtitle: "२०१३–२०२४ के वास्तविक भारतीय जिला फसल और मौसम रिकॉर्ड पर जाँचे गए",
    audit_cls_title: "फसल जोखिम अनुमान की सटीकता",
    th_model: "अनुमान विधि",
    th_acc: "सटीकता",
    th_prec: "प्रिसिजन",
    th_rec: "रिकॉल",
    th_f1: "F1-स्कोर",
    th_roc_auc: "ROC-AUC",
    th_pr_auc: "PR-AUC",
    th_brier: "त्रुटि स्कोर",
    audit_reg_title: "फसल उपज अनुमान की सटीकता",
    th_mae: "औसत अंतर (किग्रा/हेक्टेयर)",
    th_rmse: "RMSE (किग्रा/हेक्टेयर)",
    th_r2: "सटीकता (R²)",
    audit_leakage_note: "सत्यापित नियम: अनुमान केवल बुवाई से पहले की मिट्टी, मौसम, MSP दर और पिछले जिला रिकॉर्ड का उपयोग करते हैं।",

    // Auth Modal
    modal_title_login: "किसान लॉगिन",
    modal_title_reg: "किसान पंजीकरण",
    tab_login: "लॉगिन",
    tab_register: "पंजीकरण",
    lbl_auth_name: "पूरा नाम",
    lbl_auth_phone: "मोबाइल नंबर या ईमेल",
    lbl_auth_password: "पासवर्ड",
    lbl_auth_state: "राज्य (वैकल्पिक)",
    lbl_auth_district: "जिला (वैकल्पिक)",
    btn_submit_login: "लॉगिन करें",
    btn_submit_reg: "खाता बनाएं",
    auth_success_login: "सफलतापूर्वक लॉगिन किया गया!",
    auth_success_reg: "खाता बन गया और लॉगिन हो गया!",
    auth_subheading_login: "अपने कृषि डैशबोर्ड में प्रवेश करें",
    auth_subheading_reg: "व्यक्तिगत निर्णय समर्थन के लिए कृषिसंपदा से जुड़ें",
    auth_switch_to_reg_prompt: "खाता नहीं है?",
    auth_switch_to_reg_link: "यहाँ पंजीकरण करें",
    auth_switch_to_login_prompt: "पहले से खाता है?",
    auth_switch_to_login_link: "यहाँ लॉगिन करें",
    auth_demo_hint: "💡 डेमो किसान: ramesh.farmer@example.com / SecurePassword123 या नया खाता बनाएं",

    // Soil Names
    "Loamy": "Loamy (दोमट/काली)",
    "Clayey": "Clayey (चिकनी मिट्टी)",
    "Sandy": "Sandy (बलुई मिट्टी)",
    "Clayey skeletal": "Clayey Skeletal (कंकरीली दोमट)",

    // Decision Center & Planning Tools
    decision_center_title: "स्मार्ट खेती योजना उपकरण",
    decision_center_subtitle: "आय लक्ष्य पाने, सही फसल मिश्रण चुनने और मौसम सुरक्षा जांचने के सरल उपकरण",
    tab_target_path: "अपना आय लक्ष्य कैसे पाएं",
    tab_portfolio: "आपकी जमीन के लिए सही फसल मिश्रण",
    tab_survival: "मौसम और संकट सुरक्षा जांच",
    tab_strategy: "आपकी पूरी खेती योजना",

    // Target Path
    target_revenue_lbl: "आपका आय लक्ष्य (₹)",
    current_revenue_lbl: "वर्तमान संभावित आय",
    target_gap_lbl: "लक्ष्य से कमी",
    target_surplus_lbl: "लक्ष्य से अतिरिक्त आय",
    target_achieved_badge: "✓ लक्ष्य प्राप्त",
    target_missed_badge: "✕ लक्ष्य शेष",
    recommended_path: "लक्ष्य पाने के सबसे अच्छे तरीके",
    revenue_gain: "अतिरिक्त आय:",
    remaining_gap: "शेष कमी:",
    btn_calc_path: "सही तरीके खोजें",
    target_path_quick_title: "त्वरित लक्ष्य चुनें:",
    target_current_plus_25: "+२५% लक्ष्य",
    target_current_plus_50: "+५०% लक्ष्य",
    target_current_plus_100: "२ गुना लक्ष्य",

    // Portfolio Optimizer
    portfolio_title: "आपकी जमीन के लिए सही फसल मिश्रण",
    portfolio_subtitle: "स्थिर आय पाने और मौसम जोखिम से बचने के लिए अपनी जमीन अलग-अलग फसलों में बांटें",
    risk_preference: "आप किस तरह की योजना चाहते हैं?",
    pref_conservative: "सुरक्षित और स्थिर (कम जोखिम)",
    pref_balanced: "संतुलित (अच्छी आय और सुरक्षा)",
    pref_aggressive: "अधिकतम लाभ",
    expected_portfolio_revenue: "कुल संभावित आय",
    portfolio_risk: "संयुक्त जोखिम स्कोर",
    land_allocation: "जमीन का फसलवार बंटवारा",
    btn_optimize: "सही फसल मिश्रण खोजें",
    comparison_plans_title: "अलग-अलग खेती योजनाओं की तुलना",
    th_crop_name: "फसल",
    th_alloc_area: "जमीन हिस्सा",
    th_yield_per_acre: "संभावित उपज",
    th_rev_per_acre: "आय / एकड़",
    th_total_crop_rev: "कुल आय ₹",
    th_risk_rating: "जोखिम स्तर",
    th_rev_contrib: "आय हिस्सा",

    // Survival Simulator
    survival_title: "मौसम और संकट सुरक्षा जांच",
    survival_subtitle: "सूखा, भारी बारिश, गर्मी या ठंड में आपकी फसल की आय सुरक्षित रहेगी या नहीं, जांचें",
    financial_resilience: "कुल मौसम सुरक्षा स्कोर",
    scenarios_passed: "सुरक्षित मौसम स्थितियां:",
    tolerance_title: "न्यूनतम उपज और सुरक्षित मौसम सीमाएं",
    min_required_yield: "लक्ष्य पूरा करने हेतु न्यूनतम आवश्यक उपज:",
    best_case: "अच्छे मौसम में आय:",
    worst_case: "खराब मौसम में आय:",
    average_revenue: "औसत मौसम आय:",
    revenue_range: "आय अंतर दायरा:",
    btn_run_survival: "मौसम सुरक्षा जांचें",

    // Final Farm Strategy
    strategy_title: "आपकी पूरी खेती कार्य योजना",
    strategy_subtitle: "संभावित आय, सही फसल मिश्रण और मौसम सुरक्षा का एक साथ सारांश",
    strategy_rec_alloc: "आपकी जमीन के लिए सुझाया गया फसल मिश्रण:",
    strategy_disclaimer: "जिले के पिछले फसल और मौसम रिकॉर्ड पर आधारित अनुमानित मार्गदर्शन। वास्तविक उपज स्थानीय देखभाल और बाजार भाव पर निर्भर करती है।"
  }
};


let currentLang = "en";

function getTranslation(key) {
  const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  return dict[key] || TRANSLATIONS.en[key] || key;
}

function setLanguage(lang) {
  if (!TRANSLATIONS[lang]) return;
  currentLang = lang;
  localStorage.setItem("agrisampada_lang", lang);

  // Update active class on language switcher buttons
  document.querySelectorAll(".lang-btn").forEach(btn => {
    if (btn.getAttribute("data-lang") === lang) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  // Apply translations to all DOM elements with data-i18n
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    el.textContent = getTranslation(key);
  });

  // Apply translations to placeholders
  document.querySelectorAll("[data-i18n-ph]").forEach(el => {
    const key = el.getAttribute("data-i18n-ph");
    el.setAttribute("placeholder", getTranslation(key));
  });

  // Dispatch event for components that need re-rendering
  window.dispatchEvent(new CustomEvent("languageChanged", { detail: { lang } }));
}

// Initialize saved language
document.addEventListener("DOMContentLoaded", () => {
  const saved = localStorage.getItem("agrisampada_lang") || "en";
  setLanguage(saved);
});
