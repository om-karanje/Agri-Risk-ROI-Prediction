/**
 * AgriSampada - Multi-Page Application Logic, State Persistence & API Orchestration
 * Powers Login/Register, Dashboard Prediction, What-If Simulator, Target Path,
 * Portfolio Optimizer, Survival Simulator, Final Strategy, History & Model Audit pages.
 */

const STATE_STORAGE_KEY = "agrisampada_app_state";

// Application State (persisted across feature pages via localStorage)
const AppState = {
  currentUser: null,
  options: null,
  districtDefaults: {},
  formInputs: {
    state: "Maharashtra",
    district: "Pune",
    crop: "Soyabean",
    soil_type: "Loamy",
    area_acres: 2.5,
    rainfall_mm: "",
    temperature_c: ""
  },
  targetRevenue: 400000,
  lastPrediction: null,
  lastSimulation: null,
  lastTargetPath: null,
  lastPortfolio: null,
  lastSurvival: null
};

function getCurrentPage() {
  return document.body.getAttribute("data-page") || "dashboard";
}

function saveAppState() {
  try {
    const payload = {
      formInputs: AppState.formInputs,
      targetRevenue: AppState.targetRevenue,
      lastPrediction: AppState.lastPrediction,
      lastSimulation: AppState.lastSimulation,
      lastTargetPath: AppState.lastTargetPath,
      lastPortfolio: AppState.lastPortfolio,
      lastSurvival: AppState.lastSurvival
    };
    localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(payload));
  } catch (err) {
    console.warn("Could not save app state:", err);
  }
}

function loadAppState() {
  try {
    const raw = localStorage.getItem(STATE_STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved.formInputs) AppState.formInputs = { ...AppState.formInputs, ...saved.formInputs };
    if (saved.targetRevenue) AppState.targetRevenue = saved.targetRevenue;
    if (saved.lastPrediction) AppState.lastPrediction = saved.lastPrediction;
    if (saved.lastSimulation) AppState.lastSimulation = saved.lastSimulation;
    if (saved.lastTargetPath) AppState.lastTargetPath = saved.lastTargetPath;
    if (saved.lastPortfolio) AppState.lastPortfolio = saved.lastPortfolio;
    if (saved.lastSurvival) AppState.lastSurvival = saved.lastSurvival;
  } catch (err) {
    console.warn("Could not restore app state:", err);
  }
}

// =========================================================================
// Initialization
// =========================================================================
document.addEventListener("DOMContentLoaded", async () => {
  loadAppState();
  setupEventListeners();

  const page = getCurrentPage();
  const isAuthed = await checkAuthSession(page);
  if (page === "login" || !isAuthed) return;

  if (["dashboard", "simulator", "target-path", "portfolio", "survival", "strategy"].includes(page)) {
    await loadMetadataOptions();
  }

  await initializeCurrentPage(page);
});

async function initializeCurrentPage(page) {
  syncTargetRevenueInputs();

  if (page === "dashboard") {
    if (AppState.lastPrediction) {
      renderPredictionResults(AppState.lastPrediction);
    }
    return;
  }

  if (["simulator", "target-path", "portfolio", "survival", "strategy"].includes(page)) {
    renderFarmContextBar();
  }

  if (page === "simulator") {
    const params = new URLSearchParams(window.location.search);
    const requestedCrop = params.get("crop");
    if (AppState.lastPrediction) {
      updateSimulatorCurrentPlan(AppState.lastPrediction.current_plan);
    }
    if (requestedCrop) {
      const simCrop = document.getElementById("sim-crop");
      if (simCrop) simCrop.value = requestedCrop;
      await ensureBasePrediction();
      await handleRunSimulation();
    } else if (AppState.lastSimulation) {
      renderSimulationResults(AppState.lastSimulation);
    }
  } else if (page === "target-path") {
    if (AppState.lastTargetPath) {
      renderTargetPathResults(AppState.lastTargetPath);
    } else if (AppState.lastPrediction) {
      await loadTargetPath();
    }
  } else if (page === "portfolio") {
    const portAreaInput = document.getElementById("port-area-input");
    if (portAreaInput) {
      if (AppState.lastPortfolio && AppState.lastPortfolio.total_area_acres) {
        portAreaInput.value = AppState.lastPortfolio.total_area_acres;
      } else if (AppState.lastPrediction) {
        portAreaInput.value = AppState.lastPrediction.current_plan.area_acres;
      }
    }
    if (AppState.lastPortfolio) {
      const savedPref = AppState.lastPortfolio.risk_preference;
      const prefEl = savedPref ? document.querySelector(`input[name="port-pref"][value="${savedPref}"]`) : null;
      if (prefEl) prefEl.checked = true;
      renderPortfolioResults(AppState.lastPortfolio);
    } else if (AppState.lastPrediction) {
      await loadPortfolioOptimizer();
    }
  } else if (page === "survival") {
    if (AppState.lastSurvival) {
      renderSurvivalResults(AppState.lastSurvival);
    } else if (AppState.lastPrediction) {
      await loadSurvivalSimulator();
    }
  } else if (page === "strategy") {
    await synthesizeAndRenderStrategy(false);
  } else if (page === "history") {
    await loadHistory();
  } else if (page === "audit") {
    await loadModelAuditMetrics();
  }
}

function syncTargetRevenueInputs() {
  const targetRevInput = document.getElementById("global-target-revenue");
  if (targetRevInput && AppState.targetRevenue) {
    targetRevInput.value = AppState.targetRevenue;
  }
}

// =========================================================================
// Event Listeners Setup
// =========================================================================
function setupEventListeners() {
  // Dashboard state/district cascading dropdowns
  const stateSelect = document.getElementById("input-state");
  if (stateSelect) {
    stateSelect.addEventListener("change", () => handleStateChange("input-state", "input-district"));
  }
  const distSelect = document.getElementById("input-district");
  if (distSelect) {
    distSelect.addEventListener("change", () => handleDistrictChange("input-state", "input-district"));
  }

  // Quick area pills (Dashboard)
  document.querySelectorAll(".pill-btn[data-area]").forEach(btn => {
    btn.addEventListener("click", () => {
      const area = btn.getAttribute("data-area");
      const areaInput = document.getElementById("input-area");
      if (areaInput) areaInput.value = area;
    });
  });

  // Climate accordion toggle (Dashboard)
  const accordToggle = document.getElementById("climate-accordion-toggle");
  if (accordToggle) {
    accordToggle.addEventListener("click", () => {
      const body = document.getElementById("climate-accordion-body");
      if (body) body.classList.toggle("open");
    });
  }

  // Farm input form submit -> Predict (Dashboard)
  const farmForm = document.getElementById("farm-input-form");
  if (farmForm) {
    farmForm.addEventListener("submit", handlePredictSubmit);
  }

  // Simulator Run button
  const simBtn = document.getElementById("btn-run-sim");
  if (simBtn) {
    simBtn.addEventListener("click", handleRunSimulation);
  }

  // Auth tabs (Login / Register)
  const tabLogin = document.getElementById("tab-btn-login");
  const tabReg = document.getElementById("tab-btn-reg");
  const formLogin = document.getElementById("auth-login-form");
  const formReg = document.getElementById("auth-reg-form");

  if (tabLogin) tabLogin.addEventListener("click", switchToLoginTab);
  if (tabReg) tabReg.addEventListener("click", switchToRegisterTab);

  const linkSwitchReg = document.getElementById("link-switch-to-reg");
  if (linkSwitchReg) linkSwitchReg.addEventListener("click", switchToRegisterTab);

  const linkSwitchLogin = document.getElementById("link-switch-to-login");
  if (linkSwitchLogin) linkSwitchLogin.addEventListener("click", switchToLoginTab);

  if (formLogin) formLogin.addEventListener("submit", handleLoginSubmit);
  if (formReg) formReg.addEventListener("submit", handleRegisterSubmit);

  // Logout button
  const logoutBtn = document.getElementById("btn-logout");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", handleLogout);
  }

  // History refresh button
  const refreshHistBtn = document.getElementById("btn-refresh-history");
  if (refreshHistBtn) {
    refreshHistBtn.addEventListener("click", loadHistory);
  }

  // Strategy synthesize button
  const refreshStrategyBtn = document.getElementById("btn-refresh-strategy");
  if (refreshStrategyBtn) {
    refreshStrategyBtn.addEventListener("click", () => synthesizeAndRenderStrategy(true));
  }

  // Language buttons
  document.querySelectorAll(".lang-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const lang = btn.getAttribute("data-lang");
      if (typeof setLanguage === "function") {
        setLanguage(lang);
      }
    });
  });

  // Target Revenue Quick Presets
  document.querySelectorAll(".target-preset-btn").forEach(btn => {
    btn.addEventListener("click", async () => {
      const targetInput = document.getElementById("global-target-revenue");
      if (!targetInput) return;

      const directTarget = btn.getAttribute("data-target");
      const multTarget = btn.getAttribute("data-target-mult");

      if (directTarget) {
        targetInput.value = directTarget;
      } else if (multTarget && AppState.lastPrediction) {
        const currRev = AppState.lastPrediction.current_plan.expected_amount_rs;
        const computed = Math.round((currRev * parseFloat(multTarget)) / 1000) * 1000;
        targetInput.value = Math.max(50000, computed);
      }

      AppState.targetRevenue = parseFloat(targetInput.value) || 400000;
      saveAppState();
      await rerunActiveAnalyticalFeature();
    });
  });

  // Target Revenue input change
  const targetRevInput = document.getElementById("global-target-revenue");
  if (targetRevInput) {
    targetRevInput.addEventListener("change", async () => {
      const val = parseFloat(targetRevInput.value);
      if (!isNaN(val) && val > 0) {
        AppState.targetRevenue = val;
        saveAppState();
        await rerunActiveAnalyticalFeature();
      }
    });
  }

  // Recalculate Target Paths Button
  const btnRefreshTP = document.getElementById("btn-refresh-target-path");
  if (btnRefreshTP) {
    btnRefreshTP.addEventListener("click", () => loadTargetPath());
  }

  // Run Portfolio Optimizer Button & auto-update on preference/area change
  const btnRunPort = document.getElementById("btn-run-portfolio");
  if (btnRunPort) {
    btnRunPort.addEventListener("click", () => loadPortfolioOptimizer());
  }
  document.querySelectorAll('input[name="port-pref"]').forEach(radio => {
    radio.addEventListener("change", () => loadPortfolioOptimizer());
  });
  const portAreaField = document.getElementById("port-area-input");
  if (portAreaField) {
    portAreaField.addEventListener("change", () => loadPortfolioOptimizer());
  }

  // Run Survival Simulator Button
  const btnRunSurv = document.getElementById("btn-trigger-survival");
  if (btnRunSurv) {
    btnRunSurv.addEventListener("click", () => loadSurvivalSimulator());
  }

  // Listen for languageChanged event to re-render dynamic components on the current page
  window.addEventListener("languageChanged", () => {
    const page = getCurrentPage();
    if (["simulator", "target-path", "portfolio", "survival", "strategy"].includes(page)) {
      renderFarmContextBar();
    }
    if (page === "dashboard" && AppState.lastPrediction) {
      renderPredictionResults(AppState.lastPrediction);
    } else if (page === "simulator") {
      if (AppState.lastPrediction) updateSimulatorCurrentPlan(AppState.lastPrediction.current_plan);
      if (AppState.lastSimulation) renderSimulationResults(AppState.lastSimulation);
    } else if (page === "target-path" && AppState.lastTargetPath) {
      renderTargetPathResults(AppState.lastTargetPath);
    } else if (page === "portfolio" && AppState.lastPortfolio) {
      renderPortfolioResults(AppState.lastPortfolio);
    } else if (page === "survival" && AppState.lastSurvival) {
      renderSurvivalResults(AppState.lastSurvival);
    } else if (page === "strategy") {
      renderFinalFarmStrategy();
    } else if (page === "history") {
      loadHistory();
    }
  });
}

async function rerunActiveAnalyticalFeature() {
  const page = getCurrentPage();
  if (page === "target-path") {
    await loadTargetPath();
  } else if (page === "portfolio") {
    await loadPortfolioOptimizer();
  } else if (page === "survival") {
    await loadSurvivalSimulator();
  } else if (page === "strategy") {
    await synthesizeAndRenderStrategy(true);
  }
}

// =========================================================================
// Shared Farm Context Bar (Used on Dedicated Feature Pages)
// =========================================================================
function renderFarmContextBar() {
  const bar = document.getElementById("farm-context-bar");
  if (!bar) return;

  const hasPred = Boolean(AppState.lastPrediction && AppState.lastPrediction.current_plan);
  const curr = hasPred ? AppState.lastPrediction.current_plan : null;

  const summaryHtml = hasPred
    ? `
      <div class="context-summary-row">
        <div class="context-pills">
          <span class="context-pill">📍 <strong>${curr.district}, ${curr.state}</strong></span>
          <span class="context-pill">🌱 <strong>${curr.crop}</strong> (${curr.soil_type})</span>
          <span class="context-pill">📏 <strong>${curr.area_acres} Acres</strong></span>
          <span class="context-pill">💰 <strong style="color: var(--accent-gold);">₹${curr.expected_amount_rs.toLocaleString("en-IN")}</strong></span>
          <span class="context-pill">⚡ Risk: <strong>${curr.risk_score}% (${curr.risk_level})</strong></span>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-toggle-context-form" data-i18n="ctx_change_plan">
          ${getTranslation("ctx_change_plan")}
        </button>
      </div>
    `
    : `
      <div class="context-summary-row">
        <div style="font-size: 13px; color: var(--text-secondary);" data-i18n="ctx_prompt">
          ${getTranslation("ctx_prompt")}
        </div>
      </div>
    `;

  const panelHiddenClass = hasPred ? "hidden" : "";
  const saved = AppState.formInputs;

  const formHtml = `
    <div class="context-edit-panel ${panelHiddenClass}" id="context-edit-panel">
      <form id="context-farm-form" class="context-edit-grid">
        <div class="form-group">
          <label class="form-label" for="ctx-state" data-i18n="lbl_state">${getTranslation("lbl_state")}</label>
          <select id="ctx-state" class="form-select" required></select>
        </div>
        <div class="form-group">
          <label class="form-label" for="ctx-district" data-i18n="lbl_district">${getTranslation("lbl_district")}</label>
          <select id="ctx-district" class="form-select" required></select>
        </div>
        <div class="form-group">
          <label class="form-label" for="ctx-crop" data-i18n="lbl_crop">${getTranslation("lbl_crop")}</label>
          <select id="ctx-crop" class="form-select" required></select>
        </div>
        <div class="form-group">
          <label class="form-label" for="ctx-soil" data-i18n="lbl_soil">${getTranslation("lbl_soil")}</label>
          <select id="ctx-soil" class="form-select" required></select>
        </div>
        <div class="form-group">
          <label class="form-label" for="ctx-area" data-i18n="lbl_area">${getTranslation("lbl_area")}</label>
          <input type="number" id="ctx-area" class="form-input" min="0.1" step="0.1" value="${saved.area_acres || 2.5}" required>
        </div>
        <div>
          <button type="submit" class="btn btn-primary btn-full" id="btn-ctx-apply" data-i18n="ctx_load_run">
            ${getTranslation("ctx_load_run")}
          </button>
        </div>
      </form>
    </div>
  `;

  bar.innerHTML = summaryHtml + formHtml;

  populateContextFormDropdowns();

  const toggleBtn = document.getElementById("btn-toggle-context-form");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const panel = document.getElementById("context-edit-panel");
      if (panel) panel.classList.toggle("hidden");
    });
  }

  const ctxState = document.getElementById("ctx-state");
  if (ctxState) {
    ctxState.addEventListener("change", () => handleStateChange("ctx-state", "ctx-district"));
  }

  const ctxForm = document.getElementById("context-farm-form");
  if (ctxForm) {
    ctxForm.addEventListener("submit", handleContextFarmSubmit);
  }
}

function populateContextFormDropdowns() {
  if (!AppState.options) return;
  const data = AppState.options;
  const saved = AppState.formInputs || {};

  const stateEl = document.getElementById("ctx-state");
  const distEl = document.getElementById("ctx-district");
  const cropEl = document.getElementById("ctx-crop");
  const soilEl = document.getElementById("ctx-soil");

  if (stateEl) {
    stateEl.innerHTML = data.states.map(s => `<option value="${s}">${s}</option>`).join("");
    stateEl.value = data.states.includes(saved.state) ? saved.state : data.states[0];
  }

  if (distEl && stateEl) {
    const districts = data.states_districts[stateEl.value] || [];
    distEl.innerHTML = districts.map(d => `<option value="${d}">${d}</option>`).join("");
    distEl.value = districts.includes(saved.district) ? saved.district : (districts[0] || "");
  }

  if (cropEl) {
    cropEl.innerHTML = data.crops.map(c => `<option value="${c}">${c}</option>`).join("");
    cropEl.value = data.crops.includes(saved.crop) ? saved.crop : data.crops[0];
  }

  if (soilEl) {
    soilEl.innerHTML = data.soils.map(s => `<option value="${s}">${getTranslation(s) || s}</option>`).join("");
    soilEl.value = data.soils.includes(saved.soil_type) ? saved.soil_type : data.soils[0];
  }
}

async function handleContextFarmSubmit(e) {
  e.preventDefault();
  const state = document.getElementById("ctx-state").value;
  const district = document.getElementById("ctx-district").value;
  const crop = document.getElementById("ctx-crop").value;
  const soil_type = document.getElementById("ctx-soil").value;
  const area_acres = parseFloat(document.getElementById("ctx-area").value);

  const btn = document.getElementById("btn-ctx-apply");
  if (btn) btn.disabled = true;

  try {
    await runAndStoreBasePrediction({ state, district, crop, soil_type, area_acres });
    renderFarmContextBar();

    const page = getCurrentPage();
    if (page === "simulator") {
      updateSimulatorCurrentPlan(AppState.lastPrediction.current_plan);
      await handleRunSimulation();
    } else if (page === "portfolio") {
      const portArea = document.getElementById("port-area-input");
      if (portArea) portArea.value = area_acres;
      await loadPortfolioOptimizer();
    } else {
      await rerunActiveAnalyticalFeature();
    }
  } catch (err) {
    alert("Error loading farm profile: " + err.message);
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function ensureBasePrediction() {
  if (AppState.lastPrediction && AppState.lastPrediction.current_plan) {
    return AppState.lastPrediction;
  }
  const stateEl = document.getElementById("ctx-state");
  const distEl = document.getElementById("ctx-district");
  const cropEl = document.getElementById("ctx-crop");
  const soilEl = document.getElementById("ctx-soil");
  const areaEl = document.getElementById("ctx-area");

  const payload = {
    state: (stateEl && stateEl.value) || AppState.formInputs.state || "Maharashtra",
    district: (distEl && distEl.value) || AppState.formInputs.district || "Pune",
    crop: (cropEl && cropEl.value) || AppState.formInputs.crop || "Soyabean",
    soil_type: (soilEl && soilEl.value) || AppState.formInputs.soil_type || "Loamy",
    area_acres: (areaEl && parseFloat(areaEl.value)) || AppState.formInputs.area_acres || 2.5
  };

  await runAndStoreBasePrediction(payload);
  renderFarmContextBar();
  if (getCurrentPage() === "simulator") {
    updateSimulatorCurrentPlan(AppState.lastPrediction.current_plan);
  }
  return AppState.lastPrediction;
}

async function runAndStoreBasePrediction(payload) {
  const res = await fetch("/api/predict", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || "Prediction request failed");
  }

  AppState.formInputs = { ...AppState.formInputs, ...payload };
  AppState.lastPrediction = data.prediction;
  AppState.lastSimulation = null;
  AppState.lastTargetPath = null;
  AppState.lastPortfolio = null;
  AppState.lastSurvival = null;

  const expectedRev = data.prediction.current_plan.expected_amount_rs;
  const smartDefault = Math.round((expectedRev * 1.25) / 10000) * 10000;
  AppState.targetRevenue = Math.max(50000, smartDefault);
  syncTargetRevenueInputs();
  saveAppState();
  return data.prediction;
}

// =========================================================================
// Dropdown Population & Cascading Logic
// =========================================================================
async function loadMetadataOptions() {
  try {
    const res = await fetch("/api/meta/options");
    if (!res.ok) throw new Error("Failed to load metadata options");
    const data = await res.json();
    AppState.options = data;

    // Dashboard State dropdown
    const stateSelect = document.getElementById("input-state");
    if (stateSelect) {
      stateSelect.innerHTML = `<option value="" disabled selected data-i18n="select_state_ph">${getTranslation("select_state_ph")}</option>`;
      data.states.forEach(st => {
        const opt = document.createElement("option");
        opt.value = st;
        opt.textContent = st;
        stateSelect.appendChild(opt);
      });
    }

    // Crop dropdowns (Dashboard & Simulator)
    const cropSelect = document.getElementById("input-crop");
    const simCrop = document.getElementById("sim-crop");
    const cropsHtml = `<option value="" disabled selected data-i18n="select_crop_ph">${getTranslation("select_crop_ph")}</option>` +
      data.crops.map(c => `<option value="${c}">${c}</option>`).join("");

    if (cropSelect) cropSelect.innerHTML = cropsHtml;
    if (simCrop) simCrop.innerHTML = data.crops.map(c => `<option value="${c}">${c}</option>`).join("");

    // Soil dropdowns (Dashboard & Simulator)
    const soilSelect = document.getElementById("input-soil");
    const simSoil = document.getElementById("sim-soil");
    const soilsHtml = `<option value="" disabled selected data-i18n="select_soil_ph">${getTranslation("select_soil_ph")}</option>` +
      data.soils.map(s => `<option value="${s}">${getTranslation(s) || s}</option>`).join("");

    if (soilSelect) soilSelect.innerHTML = soilsHtml;
    if (simSoil) simSoil.innerHTML = data.soils.map(s => `<option value="${s}">${getTranslation(s) || s}</option>`).join("");

    // Restore saved dashboard inputs or select defaults
    const saved = AppState.formInputs;
    if (stateSelect) {
      const targetState = data.states.includes(saved.state) ? saved.state : (data.states.includes("Maharashtra") ? "Maharashtra" : data.states[0]);
      if (targetState) {
        stateSelect.value = targetState;
        handleStateChange("input-state", "input-district");
        const distSelect = document.getElementById("input-district");
        const districts = data.states_districts[targetState] || [];
        const targetDist = districts.includes(saved.district) ? saved.district : (districts.includes("Pune") ? "Pune" : districts[0]);
        if (distSelect && targetDist) {
          distSelect.value = targetDist;
          await handleDistrictChange("input-state", "input-district");
        }
      }
      if (cropSelect) cropSelect.value = data.crops.includes(saved.crop) ? saved.crop : "Soyabean";
      if (soilSelect) soilSelect.value = data.soils.includes(saved.soil_type) ? saved.soil_type : "Loamy";
      const areaInput = document.getElementById("input-area");
      if (areaInput && saved.area_acres) areaInput.value = saved.area_acres;
    }

    // Re-populate context bar if present
    populateContextFormDropdowns();
  } catch (err) {
    console.error("Error loading options:", err);
  }
}

function handleStateChange(stateId = "input-state", distId = "input-district") {
  const stateSelect = document.getElementById(stateId);
  const distSelect = document.getElementById(distId);
  if (!stateSelect || !distSelect || !AppState.options) return;

  const selectedState = stateSelect.value;
  const districts = AppState.options.states_districts[selectedState] || [];

  distSelect.innerHTML = `<option value="" disabled selected data-i18n="select_district_ph">${getTranslation("select_district_ph")}</option>`;
  districts.forEach(d => {
    const opt = document.createElement("option");
    opt.value = d;
    opt.textContent = d;
    distSelect.appendChild(opt);
  });
  distSelect.disabled = false;
  if (districts.length > 0 && distId === "ctx-district") {
    distSelect.value = districts[0];
  }
}

async function handleDistrictChange(stateId = "input-state", distId = "input-district") {
  const stateSelect = document.getElementById(stateId);
  const distSelect = document.getElementById(distId);
  if (!stateSelect || !distSelect) return;

  const state = stateSelect.value;
  const district = distSelect.value;
  if (!state || !district) return;

  try {
    const res = await fetch(`/api/meta/climate-defaults?state=${encodeURIComponent(state)}&district=${encodeURIComponent(district)}`);
    if (res.ok) {
      const defaults = await res.json();
      AppState.districtDefaults = defaults;

      const rainInput = document.getElementById("input-rainfall");
      const tempInput = document.getElementById("input-temp");
      const simRain = document.getElementById("sim-rain");
      const simTemp = document.getElementById("sim-temp");

      if (rainInput) rainInput.placeholder = `District normal: ${defaults.annual_rainfall_mm} mm`;
      if (tempInput) tempInput.placeholder = `District normal: ${defaults.annual_mean_temp_c} °C`;
      if (simRain) simRain.value = defaults.annual_rainfall_mm;
      if (simTemp) simTemp.value = defaults.annual_mean_temp_c;
    }
  } catch (err) {
    console.error("Error loading climate defaults:", err);
  }
}

// =========================================================================
// Main Farmer Prediction Flow (Dashboard Page)
// =========================================================================
async function handlePredictSubmit(e) {
  e.preventDefault();

  const state = document.getElementById("input-state").value;
  const district = document.getElementById("input-district").value;
  const crop = document.getElementById("input-crop").value;
  const soil_type = document.getElementById("input-soil").value;
  const area_acres = parseFloat(document.getElementById("input-area").value);

  const rainfallVal = document.getElementById("input-rainfall").value;
  const tempVal = document.getElementById("input-temp").value;

  if (!state || !district || !crop || !soil_type || isNaN(area_acres) || area_acres <= 0) {
    alert("Please fill in all required farm parameters.");
    return;
  }

  const payload = { state, district, crop, soil_type, area_acres };
  if (rainfallVal.trim() !== "") payload.rainfall_mm = parseFloat(rainfallVal);
  if (tempVal.trim() !== "") payload.temperature_c = parseFloat(tempVal);

  const submitBtn = document.getElementById("btn-submit-predict");
  const originalText = submitBtn.innerHTML;
  submitBtn.disabled = true;
  submitBtn.innerHTML = `
    <svg class="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="10" stroke-opacity="0.25"></circle>
      <path d="M12 2a10 10 0 0 1 10 10"></path>
    </svg>
    <span>${getTranslation("btn_predicting")}</span>
  `;

  try {
    const prediction = await runAndStoreBasePrediction(payload);
    renderPredictionResults(prediction);

    const resultsContainer = document.getElementById("prediction-results-container");
    if (resultsContainer) {
      resultsContainer.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  } catch (err) {
    alert("Prediction Error: " + err.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;
  }
}

function setTextIfExists(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function renderPredictionResults(prediction) {
  const current = prediction.current_plan;
  const alternatives = prediction.alternatives;

  const placeholder = document.getElementById("results-placeholder");
  const content = document.getElementById("results-content");
  if (placeholder) placeholder.classList.add("hidden");
  if (content) content.classList.remove("hidden");

  setTextIfExists("res-yield-total", current.total_yield_quintals.toLocaleString("en-IN"));
  setTextIfExists("res-yield-ha", current.predicted_yield_kg_ha.toLocaleString("en-IN"));

  setTextIfExists("res-revenue-amount", "₹" + current.expected_amount_rs.toLocaleString("en-IN"));
  setTextIfExists("res-msp-rate", `₹${current.support_price_rs_per_quintal.toLocaleString("en-IN")} / q (${current.support_price_type})`);
  setTextIfExists("res-revenue-adj", "₹" + current.risk_adjusted_amount_rs.toLocaleString("en-IN"));

  renderRiskGauge("gauge-mount", current.risk_score, current.risk_level);
  setTextIfExists("res-prob-success", (current.p_success * 100).toFixed(1) + "%");
  setTextIfExists("res-prob-risk", (current.p_risk * 100).toFixed(1) + "%");

  renderSHAPFactors("shap-inc-container", "shap-red-container", current.risk_explanation);
  renderAlternativeCropsCards(current, alternatives);
}

function renderAlternativeCropsCards(current, alternatives) {
  const container = document.getElementById("alt-cards-container");
  if (!container) return;

  const currentPlanHtml = `
    <div class="alt-card">
      <div class="alt-card-header">
        <div>
          <div class="alt-tag" data-i18n="current_crop_label">${getTranslation("current_crop_label")}</div>
          <div class="alt-crop-name">${current.crop}</div>
        </div>
      </div>
      <div class="alt-metrics-list">
        <div class="alt-metric-item">
          <span class="alt-metric-lbl" data-i18n="lbl_alt_yield">${getTranslation("lbl_alt_yield")}</span>
          <span class="alt-metric-val">${current.predicted_yield_q_acre} q/acre</span>
        </div>
        <div class="alt-metric-item">
          <span class="alt-metric-lbl" data-i18n="lbl_alt_revenue">${getTranslation("lbl_alt_revenue")}</span>
          <span class="alt-metric-val">₹${current.expected_amount_rs.toLocaleString("en-IN")}</span>
        </div>
        <div class="alt-metric-item">
          <span class="alt-metric-lbl" data-i18n="lbl_alt_risk">${getTranslation("lbl_alt_risk")}</span>
          <span class="alt-metric-val gauge-badge badge-${current.risk_level.toLowerCase()}">${getTranslation("risk_" + current.risk_level.toLowerCase())} (${current.risk_score}%)</span>
        </div>
      </div>
      <div style="font-size: 11px; color: var(--text-muted); text-align: center;">Active Reference Plan</div>
    </div>
  `;

  const altsHtml = alternatives.map((alt, idx) => {
    const isRecommended = alt.is_lower_risk || alt.is_higher_revenue;
    const diffRevFormatted = alt.diff_amount_rs >= 0 ? `+₹${alt.diff_amount_rs.toLocaleString("en-IN")}` : `-₹${Math.abs(alt.diff_amount_rs).toLocaleString("en-IN")}`;
    const diffRiskFormatted = alt.diff_risk_score <= 0 ? `${alt.diff_risk_score}%` : `+${alt.diff_risk_score}%`;

    return `
      <div class="alt-card ${isRecommended ? 'recommended' : ''}">
        <div class="alt-card-header">
          <div>
            <div class="alt-tag">${getTranslation(`alt_${idx + 1}_label`) || `Alternative #${idx + 1}`}</div>
            <div class="alt-crop-name">${alt.crop}</div>
          </div>
          <div class="alt-comparison-pill ${alt.is_lower_risk ? 'pill-green' : 'pill-gold'}">
            ${alt.is_lower_risk ? getTranslation('badge_lower_risk') : getTranslation('badge_higher_rev')}
          </div>
        </div>

        <div class="alt-metrics-list">
          <div class="alt-metric-item">
            <span class="alt-metric-lbl" data-i18n="lbl_alt_yield">${getTranslation("lbl_alt_yield")}</span>
            <span class="alt-metric-val">${alt.predicted_yield_q_acre} q/acre</span>
          </div>
          <div class="alt-metric-item">
            <span class="alt-metric-lbl" data-i18n="lbl_alt_revenue">${getTranslation("lbl_alt_revenue")}</span>
            <span class="alt-metric-val">₹${alt.expected_amount_rs.toLocaleString("en-IN")} <span style="font-size: 11px; color: ${alt.diff_amount_rs >= 0 ? '#34D399' : '#F87171'};">(${diffRevFormatted})</span></span>
          </div>
          <div class="alt-metric-item">
            <span class="alt-metric-lbl" data-i18n="lbl_alt_risk">${getTranslation("lbl_alt_risk")}</span>
            <span class="alt-metric-val gauge-badge badge-${alt.risk_level.toLowerCase()}">${getTranslation("risk_" + alt.risk_level.toLowerCase())} (${alt.risk_score}%) <span style="font-size: 11px;">(${diffRiskFormatted})</span></span>
          </div>
        </div>

        <button type="button" class="btn btn-secondary btn-sm btn-full" onclick="applyCropToSimulator('${alt.crop}')" data-i18n="btn_apply_simulator">
          ${getTranslation("btn_apply_simulator")}
        </button>
      </div>
    `;
  }).join("");

  container.innerHTML = currentPlanHtml + altsHtml;
}

// =========================================================================
// "Try Another Crop Plan" Simulator Page
// =========================================================================
function updateSimulatorCurrentPlan(current) {
  const simCrop = document.getElementById("sim-crop");
  const simSoil = document.getElementById("sim-soil");
  const simArea = document.getElementById("sim-area");
  const simRain = document.getElementById("sim-rain");
  const simTemp = document.getElementById("sim-temp");

  if (simCrop && !simCrop.value) simCrop.value = current.crop;
  if (simSoil) simSoil.value = current.soil_type;
  if (simArea) simArea.value = current.area_acres;
  if (simRain && current.climate_snapshot) simRain.value = current.climate_snapshot.rainfall_mm;
  if (simTemp && current.climate_snapshot) simTemp.value = current.climate_snapshot.temperature_c;

  const currCropEl = document.getElementById("sim-curr-crop");
  const currYieldEl = document.getElementById("sim-curr-yield");
  const currRevEl = document.getElementById("sim-curr-rev");
  const currRiskEl = document.getElementById("sim-curr-risk");

  if (currCropEl) currCropEl.textContent = current.crop;
  if (currYieldEl) currYieldEl.textContent = `${current.predicted_yield_q_acre} q/acre`;
  if (currRevEl) currRevEl.textContent = `₹${current.expected_amount_rs.toLocaleString("en-IN")}`;
  if (currRiskEl) currRiskEl.textContent = `${getTranslation("risk_" + current.risk_level.toLowerCase())} (${current.risk_score}%)`;
}

window.applyCropToSimulator = function(cropName) {
  window.location.href = `/simulator?crop=${encodeURIComponent(cropName)}`;
};

async function handleRunSimulation() {
  await ensureBasePrediction();
  const current = AppState.lastPrediction.current_plan;

  const newCrop = document.getElementById("sim-crop").value;
  const newSoil = document.getElementById("sim-soil").value;
  const newArea = parseFloat(document.getElementById("sim-area").value);
  const newRain = parseFloat(document.getElementById("sim-rain").value);
  const newTemp = parseFloat(document.getElementById("sim-temp").value);

  const currentPlanPayload = {
    state: current.state,
    district: current.district,
    crop: current.crop,
    soil_type: current.soil_type,
    area_acres: current.area_acres,
    rainfall_mm: current.climate_snapshot ? current.climate_snapshot.rainfall_mm : 1100,
    temperature_c: current.climate_snapshot ? current.climate_snapshot.temperature_c : 26
  };

  const newPlanPayload = {
    state: current.state,
    district: current.district,
    crop: newCrop,
    soil_type: newSoil,
    area_acres: newArea,
    rainfall_mm: newRain,
    temperature_c: newTemp
  };

  const simBtn = document.getElementById("btn-run-sim");
  if (simBtn) simBtn.disabled = true;

  try {
    const res = await fetch("/api/simulate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        current_plan: currentPlanPayload,
        new_plan: newPlanPayload
      })
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Simulation failed");
    }

    AppState.lastSimulation = data.simulation;
    saveAppState();
    renderSimulationResults(data.simulation);
  } catch (err) {
    alert("Simulation error: " + err.message);
  } finally {
    if (simBtn) simBtn.disabled = false;
  }
}

function renderSimulationResults(sim) {
  const wrapper = document.getElementById("sim-results-wrapper");
  if (!wrapper) return;
  wrapper.classList.remove("hidden");

  const curr = sim.current_plan;
  const newP = sim.new_plan;
  const comp = sim.comparison;

  setTextIfExists("sim-curr-crop", `${curr.crop} (${curr.soil_type})`);
  setTextIfExists("sim-curr-yield", `${curr.predicted_yield_q_acre} q/acre`);
  setTextIfExists("sim-curr-rev", `₹${curr.expected_amount_rs.toLocaleString("en-IN")}`);
  setTextIfExists("sim-curr-risk", `${getTranslation("risk_" + curr.risk_level.toLowerCase())} (${curr.risk_score}%)`);

  setTextIfExists("sim-new-crop", `${newP.crop} (${newP.soil_type})`);
  setTextIfExists("sim-new-yield", `${newP.predicted_yield_q_acre} q/acre`);
  setTextIfExists("sim-new-rev", `₹${newP.expected_amount_rs.toLocaleString("en-IN")}`);
  setTextIfExists("sim-new-risk", `${getTranslation("risk_" + newP.risk_level.toLowerCase())} (${newP.risk_score}%)`);

  const deltaYieldEl = document.getElementById("sim-delta-yield");
  const deltaRevEl = document.getElementById("sim-delta-rev");
  const deltaRiskEl = document.getElementById("sim-delta-risk");

  if (deltaYieldEl) {
    const yieldPrefix = comp.diff_yield_q_acre >= 0 ? "+" : "";
    deltaYieldEl.textContent = `${yieldPrefix}${comp.diff_yield_q_acre} q/acre (${comp.yield_percent_change}%)`;
    deltaYieldEl.className = `delta-val ${comp.diff_yield_q_acre >= 0 ? 'delta-pos' : 'delta-neg'}`;
  }

  if (deltaRevEl) {
    const revPrefix = comp.diff_amount_rs >= 0 ? "+₹" : "-₹";
    deltaRevEl.textContent = `${revPrefix}${Math.abs(comp.diff_amount_rs).toLocaleString("en-IN")} (${comp.amount_percent_change}%)`;
    deltaRevEl.className = `delta-val ${comp.is_more_profitable ? 'delta-pos' : 'delta-neg'}`;
  }

  if (deltaRiskEl) {
    const riskPrefix = comp.diff_risk_score <= 0 ? "" : "+";
    deltaRiskEl.textContent = `${riskPrefix}${comp.diff_risk_score}%`;
    deltaRiskEl.className = `delta-val ${comp.is_safer ? 'delta-pos' : 'delta-neg'}`;
  }
}

// =========================================================================
// History Tracking Page
// =========================================================================
async function loadHistory() {
  const tbody = document.getElementById("history-tbody");
  if (!tbody) return;

  try {
    const res = await fetch("/api/history");
    if (res.status === 401) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" class="text-center" style="padding: 24px; color: var(--text-muted);" data-i18n="history_login_prompt">
            ${getTranslation("history_login_prompt")}
          </td>
        </tr>
      `;
      return;
    }

    const data = await res.json();
    const history = data.history || [];

    if (history.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" class="text-center" style="padding: 24px; color: var(--text-muted);" data-i18n="history_empty">
            ${getTranslation("history_empty")}
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = history.map(item => {
      const dt = new Date(item.timestamp).toLocaleString();
      return `
        <tr>
          <td>${dt}</td>
          <td>${item.state}, ${item.district}</td>
          <td><strong>${item.crop}</strong> (${item.soil_type})</td>
          <td>${item.area_acres} Acres</td>
          <td><strong>${item.predicted_yield_q_acre}</strong></td>
          <td style="color: var(--accent-gold); font-weight: 600;">₹${item.expected_amount_rs.toLocaleString("en-IN")}</td>
          <td>${item.risk_score}%</td>
          <td><span class="gauge-badge badge-${item.risk_level.toLowerCase()}">${getTranslation("risk_" + item.risk_level.toLowerCase())}</span></td>
        </tr>
      `;
    }).join("");
  } catch (err) {
    console.error("Error loading history:", err);
  }
}

// =========================================================================
// Model Validation Audit Page
// =========================================================================
async function loadModelAuditMetrics() {
  try {
    const res = await fetch("/api/metrics");
    if (!res.ok) return;
    const data = await res.json();

    if (data.metadata) {
      const trainEl = document.getElementById("audit-meta-train");
      const splitEl = document.getElementById("audit-meta-split");
      const clsBestEl = document.getElementById("audit-meta-cls");
      const regBestEl = document.getElementById("audit-meta-reg");
      if (trainEl) trainEl.textContent = `${data.metadata.training_period} (${data.metadata.train_samples.toLocaleString("en-IN")})`;
      if (splitEl) splitEl.textContent = `${data.metadata.validation_period} (${data.metadata.val_samples.toLocaleString("en-IN")}) / ${data.metadata.test_period} (${data.metadata.test_samples.toLocaleString("en-IN")})`;
      if (clsBestEl) clsBestEl.textContent = data.metadata.best_classification_model || "--";
      if (regBestEl) regBestEl.textContent = data.metadata.best_yield_regression_model || "--";
    }

    const clsTbody = document.getElementById("audit-cls-tbody");
    const regTbody = document.getElementById("audit-reg-tbody");

    if (clsTbody && data.classification_models) {
      clsTbody.innerHTML = Object.entries(data.classification_models).map(([modelName, m]) => `
        <tr>
          <td><strong>${modelName}</strong></td>
          <td>${(m.accuracy * 100).toFixed(1)}%</td>
          <td>${(m.precision * 100).toFixed(1)}%</td>
          <td>${(m.recall * 100).toFixed(1)}%</td>
          <td>${(m.f1 * 100).toFixed(1)}%</td>
          <td><strong>${m.roc_auc.toFixed(3)}</strong></td>
          <td>${m.pr_auc.toFixed(3)}</td>
          <td>${m.brier_score.toFixed(3)}</td>
        </tr>
      `).join("");
    }

    if (regTbody && data.regression_models) {
      regTbody.innerHTML = Object.entries(data.regression_models).map(([modelName, m]) => `
        <tr>
          <td><strong>${modelName}</strong></td>
          <td>${m.mae.toFixed(1)}</td>
          <td>${m.rmse.toFixed(1)}</td>
          <td><strong>${m.r2.toFixed(3)}</strong></td>
        </tr>
      `).join("");
    }

    const testGrid = document.getElementById("audit-test-grid");
    if (testGrid && data.regression_test_metrics) {
      const rt = data.regression_test_metrics;
      testGrid.innerHTML = `
        <div class="audit-meta-card">
          <div class="audit-meta-label">2024 Test MAE</div>
          <div class="audit-meta-value">${rt.mae.toFixed(1)} kg/ha</div>
        </div>
        <div class="audit-meta-card">
          <div class="audit-meta-label">2024 Test RMSE</div>
          <div class="audit-meta-value">${rt.rmse.toFixed(1)} kg/ha</div>
        </div>
        <div class="audit-meta-card">
          <div class="audit-meta-label">2024 Test R² Score</div>
          <div class="audit-meta-value" style="color: var(--primary);">${rt.r2.toFixed(4)}</div>
        </div>
      `;
    }
  } catch (err) {
    console.error("Error loading metrics:", err);
  }
}

// =========================================================================
// Authentication Logic & Multi-Page Gate
// =========================================================================
function switchToLoginTab() {
  const tabLogin = document.getElementById("tab-btn-login");
  const tabReg = document.getElementById("tab-btn-reg");
  const formLogin = document.getElementById("auth-login-form");
  const formReg = document.getElementById("auth-reg-form");
  const heading = document.getElementById("auth-heading-text");
  const subheading = document.getElementById("auth-subheading-text");

  if (tabLogin) tabLogin.classList.add("active");
  if (tabReg) tabReg.classList.remove("active");
  if (formLogin) formLogin.classList.remove("hidden");
  if (formReg) formReg.classList.add("hidden");
  if (heading) heading.textContent = getTranslation("modal_title_login");
  if (subheading) subheading.textContent = getTranslation("auth_subheading_login");
  clearAuthAlert();
}

function switchToRegisterTab() {
  const tabLogin = document.getElementById("tab-btn-login");
  const tabReg = document.getElementById("tab-btn-reg");
  const formLogin = document.getElementById("auth-login-form");
  const formReg = document.getElementById("auth-reg-form");
  const heading = document.getElementById("auth-heading-text");
  const subheading = document.getElementById("auth-subheading-text");

  if (tabReg) tabReg.classList.add("active");
  if (tabLogin) tabLogin.classList.remove("active");
  if (formReg) formReg.classList.remove("hidden");
  if (formLogin) formLogin.classList.add("hidden");
  if (heading) heading.textContent = getTranslation("modal_title_reg");
  if (subheading) subheading.textContent = getTranslation("auth_subheading_reg");
  clearAuthAlert();
}

function showAuthAlert(msg, type = "error") {
  const alertBox = document.getElementById("auth-alert-box");
  if (alertBox) {
    alertBox.className = `auth-alert-box ${type}`;
    alertBox.textContent = msg;
    alertBox.classList.remove("hidden");
  } else {
    alert(msg);
  }
}

function clearAuthAlert() {
  const alertBox = document.getElementById("auth-alert-box");
  if (alertBox) {
    alertBox.textContent = "";
    alertBox.className = "auth-alert-box hidden";
  }
}

async function checkAuthSession(page) {
  try {
    const res = await fetch("/api/auth/me");
    if (res.ok) {
      const data = await res.json();
      if (data.authenticated && data.user) {
        setLoggedInUser(data.user);
        if (page === "login") {
          window.location.href = "/dashboard";
          return true;
        }
        return true;
      }
    }
  } catch (err) {
    console.error("Session check failed:", err);
  }

  setLoggedOutUser();
  if (page !== "login") {
    window.location.href = "/login";
  }
  return false;
}

function setLoggedInUser(user) {
  AppState.currentUser = user;
  const nameEl = document.getElementById("user-display-name");
  if (nameEl) nameEl.textContent = user.name;
}

function setLoggedOutUser() {
  AppState.currentUser = null;
  const nameEl = document.getElementById("user-display-name");
  if (nameEl) nameEl.textContent = getTranslation("guest_user");
}

async function handleLoginSubmit(e) {
  e.preventDefault();
  const phoneEmail = document.getElementById("login-phone-email").value.trim();
  const password = document.getElementById("login-password").value;
  const submitBtn = document.getElementById("btn-login-submit");

  clearAuthAlert();

  if (!phoneEmail || !password) {
    showAuthAlert("Please enter both phone/email and password", "error");
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = "Signing In...";
  }

  try {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone_or_email: phoneEmail, password })
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Login failed");
    }

    window.location.href = "/dashboard";
  } catch (err) {
    showAuthAlert(err.message, "error");
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = getTranslation("btn_submit_login");
    }
  }
}

async function handleRegisterSubmit(e) {
  e.preventDefault();
  const name = document.getElementById("reg-name").value.trim();
  const phoneEmail = document.getElementById("reg-phone-email").value.trim();
  const password = document.getElementById("reg-password").value;
  const state = document.getElementById("reg-state").value.trim();
  const submitBtn = document.getElementById("btn-reg-submit");

  clearAuthAlert();

  if (!name || !phoneEmail || !password) {
    showAuthAlert("Full name, phone/email and password are required", "error");
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = "Creating Account...";
  }

  try {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        phone_or_email: phoneEmail,
        password,
        state
      })
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Registration failed");
    }

    window.location.href = "/dashboard";
  } catch (err) {
    showAuthAlert(err.message, "error");
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = getTranslation("btn_submit_reg");
    }
  }
}

async function handleLogout() {
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } catch (err) {
    console.error("Logout failed:", err);
  }
  localStorage.removeItem(STATE_STORAGE_KEY);
  window.location.href = "/login";
}

// =========================================================================
// FEATURE 1: Target Achievement Path Page
// =========================================================================
async function loadTargetPath() {
  await ensureBasePrediction();

  const currentPlan = AppState.lastPrediction.current_plan;
  const targetRevInput = document.getElementById("global-target-revenue");
  let targetRevenue = targetRevInput ? parseFloat(targetRevInput.value) : AppState.targetRevenue;

  if (isNaN(targetRevenue) || targetRevenue <= 0) {
    targetRevenue = 400000;
    if (targetRevInput) targetRevInput.value = 400000;
  }
  AppState.targetRevenue = targetRevenue;

  const container = document.getElementById("target-paths-container");
  const refreshBtn = document.getElementById("btn-refresh-target-path");

  if (container) {
    container.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 32px; color: var(--text-muted);">
        <div style="font-size: 28px; margin-bottom: 8px;">🎯</div>
        <div style="font-weight: 600;">Analyzing Model-Supported Target Pathways...</div>
      </div>
    `;
  }

  if (refreshBtn) refreshBtn.disabled = true;

  try {
    const res = await fetch("/api/target-path", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        current_plan: currentPlan,
        target_revenue: targetRevenue
      })
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Failed to calculate target path");
    }

    AppState.lastTargetPath = data;
    saveAppState();
    renderTargetPathResults(data);
    return data;
  } catch (err) {
    if (container) {
      container.innerHTML = `
        <div style="grid-column: 1/-1; color: var(--risk-high); padding: 16px; background: rgba(239, 68, 68, 0.1); border-radius: var(--radius-sm);">
          Error calculating target paths: ${err.message}
        </div>
      `;
    }
  } finally {
    if (refreshBtn) refreshBtn.disabled = false;
  }
}

function renderTargetPathResults(data) {
  renderTargetProgressBar("target-progress-mount", data.current_revenue, data.target_revenue);

  const container = document.getElementById("target-paths-container");
  if (!container || !data.paths) return;

  if (data.paths.length === 0) {
    container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 24px;">No alternative pathways required or available.</div>`;
    return;
  }

  container.innerHTML = data.paths.map((p, idx) => {
    const isRec = idx === 0;
    const isAchieved = p.target_achieved;
    const gainPrefix = p.revenue_gain >= 0 ? "+" : "";
    const riskBadgeClass = `badge-${p.risk_level.toLowerCase()}`;
    const statusBadge = isAchieved
      ? `<span class="gauge-badge badge-low">${getTranslation("target_achieved_badge")}</span>`
      : `<span class="gauge-badge badge-medium">${getTranslation("target_missed_badge")}</span>`;

    const riskDeltaFormatted = p.risk_delta <= 0 ? `${p.risk_delta}%` : `+${p.risk_delta}%`;

    return `
      <div class="path-card ${isRec ? 'is-recommended' : ''}">
        <div>
          <div class="path-card-header">
            <span class="path-category-pill">${p.category}</span>
            <div>${statusBadge}</div>
          </div>
          <div class="path-title">${p.name}</div>
          <div class="path-rev-comparison">
            ₹${data.current_revenue.toLocaleString("en-IN")} → ₹${p.final_revenue.toLocaleString("en-IN")}
            <span class="path-rev-gain-pill">${gainPrefix}₹${p.revenue_gain.toLocaleString("en-IN")}</span>
          </div>

          <div class="path-metrics-grid">
            <div>
              <span class="text-muted">Yield:</span>
              <strong>${p.predicted_yield_q_acre} q/acre</strong>
            </div>
            <div>
              <span class="text-muted">Remaining Gap:</span>
              <strong style="color: ${p.remaining_gap > 0 ? 'var(--accent-gold)' : 'var(--risk-low)'};">₹${p.remaining_gap.toLocaleString("en-IN")}</strong>
            </div>
            <div>
              <span class="text-muted">Risk Profile:</span>
              <span class="gauge-badge ${riskBadgeClass}">${p.risk_level} (${p.risk_score}%)</span>
            </div>
            <div>
              <span class="text-muted">Risk Delta:</span>
              <strong style="color: ${p.risk_delta <= 0 ? 'var(--risk-low)' : 'var(--risk-high)'};">${riskDeltaFormatted}</strong>
            </div>
          </div>

          <div style="font-size: 12px; font-weight: 600; color: var(--text-secondary); margin-top: 8px;">Action Steps:</div>
          <ol class="path-steps-list">
            ${p.steps.map(s => `<li>${s}</li>`).join("")}
          </ol>
        </div>
      </div>
    `;
  }).join("");
}

// =========================================================================
// FEATURE 2: Crop Portfolio Optimizer Page
// =========================================================================
async function loadPortfolioOptimizer() {
  await ensureBasePrediction();

  const currentPlan = AppState.lastPrediction.current_plan;
  const areaInput = document.getElementById("port-area-input");
  const totalArea = areaInput ? parseFloat(areaInput.value) : currentPlan.area_acres;

  const targetRevInput = document.getElementById("global-target-revenue");
  const targetRevenue = targetRevInput ? parseFloat(targetRevInput.value) : AppState.targetRevenue;
  AppState.targetRevenue = targetRevenue;

  const prefRadio = document.querySelector('input[name="port-pref"]:checked');
  const riskPref = prefRadio ? prefRadio.value : "balanced";

  const btn = document.getElementById("btn-run-portfolio");
  const origBtnHtml = btn ? btn.innerHTML : "";
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<span class="animate-spin">🌀</span> <span>${getTranslation("btn_predicting")}</span>`;
  }

  try {
    const res = await fetch("/api/portfolio-optimize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        total_area_acres: totalArea,
        target_revenue: targetRevenue,
        risk_preference: riskPref,
        farm_conditions: currentPlan
      })
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Portfolio optimization failed");
    }

    AppState.lastPortfolio = data;
    saveAppState();
    renderPortfolioResults(data);
    return data;
  } catch (err) {
    alert("Portfolio Optimization Error: " + err.message);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = origBtnHtml;
    }
  }
}

function renderPortfolioResults(data) {
  const content = document.getElementById("portfolio-results-content");
  if (content) content.classList.remove("hidden");

  const revEl = document.getElementById("port-res-revenue");
  const statusEl = document.getElementById("port-res-target-status");
  const riskEl = document.getElementById("port-res-risk");
  const riskLevelEl = document.getElementById("port-res-risk-level");

  if (revEl) revEl.textContent = "₹" + data.expected_revenue.toLocaleString("en-IN");
  if (statusEl) {
    statusEl.innerHTML = data.target_achieved
      ? `<span class="gauge-badge badge-low">${getTranslation("target_achieved_badge")}</span> (+₹${data.surplus.toLocaleString("en-IN")})`
      : `<span class="gauge-badge badge-medium">${getTranslation("target_missed_badge")}</span> (Gap: ₹${data.target_gap.toLocaleString("en-IN")})`;
  }

  if (riskEl) riskEl.textContent = `${data.portfolio_risk}%`;
  if (riskLevelEl) {
    const badgeClass = `badge-${data.portfolio_risk_level.toLowerCase()}`;
    riskLevelEl.innerHTML = `<span class="gauge-badge ${badgeClass}">${data.portfolio_risk_level} RISK</span>`;
  }

  renderPortfolioAllocationBars("portfolio-allocation-chart-mount", data.crop_breakdown, data.total_area_acres);

  const tbody = document.getElementById("portfolio-tbody");
  if (tbody) {
    tbody.innerHTML = data.crop_breakdown.map(c => `
      <tr>
        <td><strong>${c.crop}</strong></td>
        <td>${c.allocated_area_acres} Acres (${c.area_percentage}%)</td>
        <td>${c.predicted_yield_q_acre} q/acre</td>
        <td>₹${c.revenue_per_acre.toLocaleString("en-IN")}</td>
        <td style="color: var(--accent-gold); font-weight: 700;">₹${c.total_revenue.toLocaleString("en-IN")}</td>
        <td><span class="gauge-badge badge-${c.risk_level.toLowerCase()}">${c.risk_level} (${c.risk_score}%)</span></td>
        <td>${c.revenue_percentage}%</td>
      </tr>
    `).join("");
  }

  const compContainer = document.getElementById("comp-plans-container");
  if (compContainer && data.comparison_plans) {
    compContainer.innerHTML = data.comparison_plans.map(plan => {
      const isAchieved = plan.target_achieved;
      const statusBadge = isAchieved
        ? `<span class="gauge-badge badge-low" style="font-size: 11px;">✓ Target Met</span>`
        : `<span class="gauge-badge badge-medium" style="font-size: 11px;">✕ Missed</span>`;

      return `
        <div class="comp-plan-card">
          <div style="display: flex; justify-content: space-between; align-items: flex-start;">
            <div class="comp-plan-title">${plan.name}</div>
            ${statusBadge}
          </div>
          <div class="comp-plan-desc">${plan.description}</div>
          <div style="font-weight: 800; font-size: 16px; color: var(--accent-gold); margin: 6px 0;">
            ₹${plan.expected_revenue.toLocaleString("en-IN")}
          </div>
          <div style="font-size: 12px; margin-bottom: 8px;">
            <span class="text-muted">Portfolio Risk:</span> <strong>${plan.portfolio_risk}%</strong>
          </div>
          <div style="font-size: 11px; background: rgba(30, 41, 59, 0.4); padding: 6px 8px; border-radius: 6px;">
            ${plan.recommended_allocation.map(a => `<strong>${a.crop}</strong>: ${a.area_acres}ac`).join(" • ")}
          </div>
        </div>
      `;
    }).join("");
  }
}

// =========================================================================
// FEATURE 3: Farm Survival Simulator Page
// =========================================================================
async function loadSurvivalSimulator() {
  await ensureBasePrediction();

  const currentPlan = AppState.lastPrediction.current_plan;
  const targetRevInput = document.getElementById("global-target-revenue");
  const targetRevenue = targetRevInput ? parseFloat(targetRevInput.value) : AppState.targetRevenue;
  AppState.targetRevenue = targetRevenue;

  const btn = document.getElementById("btn-trigger-survival");
  const origBtnHtml = btn ? btn.innerHTML : "";
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<span class="animate-spin">🌀</span> <span>Running Stress Scenarios...</span>`;
  }

  try {
    const res = await fetch("/api/survival-test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        farm_plan: currentPlan,
        target_revenue: targetRevenue
      })
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Survival test failed");
    }

    AppState.lastSurvival = data;
    saveAppState();
    renderSurvivalResults(data);
    return data;
  } catch (err) {
    alert("Survival Test Error: " + err.message);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = origBtnHtml;
    }
  }
}

function renderSurvivalResults(data) {
  const content = document.getElementById("survival-results-content");
  if (!content) return;
  content.classList.remove("hidden");

  const resil = data.financial_resilience;
  renderFinancialResilienceMeter(
    "resilience-meter-mount",
    resil.score,
    resil.tier,
    resil.scenarios_passed,
    resil.total_scenarios_tested
  );

  const sum = data.revenue_summary;
  setTextIfExists("surv-best-rev", "₹" + sum.best_case_revenue.toLocaleString("en-IN"));
  setTextIfExists("surv-worst-rev", "₹" + sum.worst_case_revenue.toLocaleString("en-IN"));
  setTextIfExists("surv-avg-rev", "₹" + sum.average_revenue.toLocaleString("en-IN"));
  setTextIfExists("surv-range-rev", "₹" + sum.revenue_range.toLocaleString("en-IN"));

  const tol = data.tolerance_analysis;
  setTextIfExists("tol-min-yield", `${tol.min_required_yield_q_acre} q/acre (${tol.min_required_yield_kg_ha} kg/ha)`);
  setTextIfExists("tol-rain-statement", tol.rainfall_tolerance_statement);
  setTextIfExists("tol-temp-statement", tol.temperature_tolerance_statement);

  const container = document.getElementById("survival-scenarios-container");
  if (container && data.scenarios) {
    container.innerHTML = data.scenarios.map(s => {
      const isPass = s.target_achieved;
      const statusBadge = isPass
        ? `<span class="gauge-badge badge-low">✓ TARGET ACHIEVED</span>`
        : `<span class="gauge-badge badge-high">✕ TARGET MISSED</span>`;

      const diffPrefix = s.diff_revenue_rs >= 0 ? "+" : "";

      return `
        <div class="scenario-card ${isPass ? 'scenario-pass' : 'scenario-fail'}">
          <div class="scenario-card-header">
            <span class="scenario-name">${s.name}</span>
            ${statusBadge}
          </div>
          <div class="scenario-desc">${s.description}</div>
          <div class="scenario-rev" style="color: ${isPass ? 'var(--text-primary)' : 'var(--risk-high)'};">
            ₹${s.expected_revenue.toLocaleString("en-IN")}
            <span style="font-size: 12px; color: ${s.diff_revenue_rs >= 0 ? 'var(--risk-low)' : 'var(--risk-high)'}; margin-left: 6px;">
              (${diffPrefix}₹${s.diff_revenue_rs.toLocaleString("en-IN")})
            </span>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 12px; margin-top: 6px;">
            <span>Yield: <strong>${s.predicted_yield_q_acre} q/ac</strong></span>
            <span>Risk: <strong>${s.risk_score}% (${s.risk_level})</strong></span>
          </div>
          <div class="scenario-condition-box">
            ${s.condition_summary}
          </div>
        </div>
      `;
    }).join("");
  }
}

// =========================================================================
// EXECUTIVE SUMMARY: Final Farm Strategy Page
// =========================================================================
async function synthesizeAndRenderStrategy(forceRefresh = false) {
  const mount = document.getElementById("strategy-summary-mount");
  if (!AppState.lastPrediction && !forceRefresh) {
    renderFinalFarmStrategy();
    return;
  }

  if (forceRefresh) {
    await ensureBasePrediction();
  }

  if (!AppState.lastPrediction) {
    renderFinalFarmStrategy();
    return;
  }

  const btn = document.getElementById("btn-refresh-strategy");
  if (btn) btn.disabled = true;

  if (mount && (forceRefresh || !AppState.lastTargetPath || !AppState.lastPortfolio || !AppState.lastSurvival)) {
    mount.innerHTML = `
      <div class="text-center py-4" style="color: var(--text-muted); padding: 32px;">
        <div style="font-size: 28px; margin-bottom: 8px;">📋</div>
        <div style="font-weight: 600;">Synthesizing Target Path, Portfolio Allocation & Survival Stress Test...</div>
      </div>
    `;
  }

  try {
    const tasks = [];
    if (forceRefresh || !AppState.lastTargetPath) tasks.push(loadTargetPath());
    if (forceRefresh || !AppState.lastPortfolio) tasks.push(loadPortfolioOptimizer());
    if (forceRefresh || !AppState.lastSurvival) tasks.push(loadSurvivalSimulator());
    if (tasks.length > 0) await Promise.all(tasks);
  } finally {
    if (btn) btn.disabled = false;
  }

  renderFinalFarmStrategy();
}

function renderFinalFarmStrategy() {
  const mount = document.getElementById("strategy-summary-mount");
  if (!mount) return;

  if (!AppState.lastPrediction) {
    mount.innerHTML = `
      <div class="text-center py-4" style="color: var(--text-muted);">
        Select or confirm your farm profile above and click "Apply Farm Plan & Analyze" (or "Synthesize Full Strategy") to generate your AgriSampada Farm Strategy.
      </div>
    `;
    return;
  }

  const pred = AppState.lastPrediction.current_plan;
  const targetRevInput = document.getElementById("global-target-revenue");
  const targetRevenue = targetRevInput ? parseFloat(targetRevInput.value) : AppState.targetRevenue;
  const targetGap = Math.max(0, targetRevenue - pred.expected_amount_rs);

  const tp = AppState.lastTargetPath;
  const port = AppState.lastPortfolio;
  const surv = AppState.lastSurvival;

  const recPathName = tp && tp.recommended_path ? tp.recommended_path.name : "Model Intervention In Progress";
  const recPathRev = tp && tp.recommended_path ? `₹${tp.recommended_path.final_revenue.toLocaleString("en-IN")}` : "--";

  const recAllocText = port && port.recommended_allocation
    ? port.recommended_allocation.map(a => `<strong>${a.crop}</strong> (${a.area_acres} Acres)`).join(" + ")
    : `Single Crop: <strong>${pred.crop}</strong> (${pred.area_acres} Acres)`;

  const portRevText = port ? `₹${port.expected_revenue.toLocaleString("en-IN")}` : `₹${pred.expected_amount_rs.toLocaleString("en-IN")}`;
  const portRiskText = port ? `${port.portfolio_risk}% (${port.portfolio_risk_level})` : `${pred.risk_score}% (${pred.risk_level})`;

  const resilienceRating = surv ? `${surv.financial_resilience.score}/100 (${surv.financial_resilience.tier})` : "Pending Stress Test";

  mount.innerHTML = `
    <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-bottom: 16px;">
      <div>
        <h3 class="card-title" style="font-size: 20px;" data-i18n="strategy_title">${getTranslation("strategy_title")}</h3>
        <p class="card-subtitle" style="font-size: 13px;" data-i18n="strategy_subtitle">${getTranslation("strategy_subtitle")}</p>
      </div>
      <span class="decision-center-badge">COMPLETE FARM PLAN</span>
    </div>

    <div class="strategy-hero-row">
      <div class="strategy-kpi-card">
        <div class="text-muted" style="font-size: 12px;" data-i18n="current_revenue_lbl">${getTranslation("current_revenue_lbl")}</div>
        <div class="strategy-kpi-val" style="color: var(--text-primary);">₹${pred.expected_amount_rs.toLocaleString("en-IN")}</div>
        <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">Crop: ${pred.crop} (${pred.area_acres} ac)</div>
      </div>

      <div class="strategy-kpi-card">
        <div class="text-muted" style="font-size: 12px;" data-i18n="target_revenue_lbl">${getTranslation("target_revenue_lbl")}</div>
        <div class="strategy-kpi-val" style="color: var(--accent-gold);">₹${targetRevenue.toLocaleString("en-IN")}</div>
        <div style="font-size: 11px; color: ${targetGap > 0 ? 'var(--accent-gold)' : 'var(--risk-low)'}; margin-top: 4px;">
          ${targetGap > 0 ? `Target Gap: ₹${targetGap.toLocaleString("en-IN")}` : 'Target Achieved'}
        </div>
      </div>

      <div class="strategy-kpi-card">
        <div class="text-muted" style="font-size: 12px;" data-i18n="expected_portfolio_revenue">${getTranslation("expected_portfolio_revenue")}</div>
        <div class="strategy-kpi-val" style="color: var(--primary);">${portRevText}</div>
        <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">Risk: ${portRiskText}</div>
      </div>

      <div class="strategy-kpi-card">
        <div class="text-muted" style="font-size: 12px;" data-i18n="financial_resilience">${getTranslation("financial_resilience")}</div>
        <div class="strategy-kpi-val" style="color: #60A5FA;">${resilienceRating}</div>
        <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">Across 7 Weather Conditions</div>
      </div>
    </div>

    <div class="strategy-portfolio-highlight">
      <div style="font-size: 13px; font-weight: 700; color: var(--primary); margin-bottom: 6px;" data-i18n="strategy_rec_alloc">
        ${getTranslation("strategy_rec_alloc")}
      </div>
      <div style="font-size: 15px; margin-bottom: 8px;">${recAllocText}</div>
      <div style="font-size: 13px; color: var(--text-secondary);">
        Best Next Step: <strong>${recPathName}</strong> (Expected ${recPathRev})
      </div>
    </div>

    <div class="strategy-disclaimer-box" data-i18n="strategy_disclaimer">
      ${getTranslation("strategy_disclaimer")}
    </div>
  `;
}
