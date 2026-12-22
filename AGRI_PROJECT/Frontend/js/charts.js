/**
 * AgriSampada - Visualizations & Chart Renderers
 * SVG Speedometer Risk Gauge & SHAP Contribution Factor Bars.
 */

function renderRiskGauge(containerId, score, level) {
  const container = document.getElementById(containerId);
  if (!container) return;

  // Clamp score between 0 and 100
  const clampedScore = Math.max(0, Math.min(100, score));

  // Map 0 -> -90 deg, 100 -> +90 deg
  const needleAngle = -90 + (clampedScore / 100) * 180;

  let color = "#10B981"; // Low (Green)
  let levelClass = "badge-low";
  let levelI18n = "risk_low";

  if (clampedScore >= 65) {
    color = "#EF4444"; // High (Red)
    levelClass = "badge-high";
    levelI18n = "risk_high";
  } else if (clampedScore >= 35) {
    color = "#F59E0B"; // Medium (Amber)
    levelClass = "badge-medium";
    levelI18n = "risk_medium";
  }

  const localizedLevel = typeof getTranslation === "function" ? getTranslation(levelI18n) : level;

  container.innerHTML = `
    <div class="gauge-wrapper">
      <svg viewBox="0 0 220 130" class="gauge-svg">
        <defs>
          <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#10B981" />
            <stop offset="35%" stop-color="#34D399" />
            <stop offset="50%" stop-color="#FBBF24" />
            <stop offset="65%" stop-color="#F59E0B" />
            <stop offset="100%" stop-color="#EF4444" />
          </linearGradient>
          <filter id="needleGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="rgba(0,0,0,0.5)" />
          </filter>
        </defs>

        <!-- Background Track Arc -->
        <path d="M 20 110 A 90 90 0 0 1 200 110" fill="none" stroke="#334155" stroke-width="16" stroke-linecap="round" />

        <!-- Gradient Active Arc -->
        <path d="M 20 110 A 90 90 0 0 1 200 110" fill="none" stroke="url(#gaugeGradient)" stroke-width="16" stroke-linecap="round" stroke-dasharray="283" stroke-dashoffset="0" opacity="0.9" />

        <!-- Ticks and Threshold Labels -->
        <text x="20" y="126" class="gauge-tick-label">0%</text>
        <text x="75" y="42" class="gauge-tick-label">35%</text>
        <text x="145" y="42" class="gauge-tick-label">65%</text>
        <text x="200" y="126" class="gauge-tick-label">100%</text>

        <!-- Pivot Center -->
        <circle cx="110" cy="110" r="10" fill="#1E293B" stroke="${color}" stroke-width="3" />

        <!-- Needle -->
        <g transform="rotate(${needleAngle}, 110, 110)" style="transition: transform 1.2s cubic-bezier(0.34, 1.56, 0.64, 1);" filter="url(#needleGlow)">
          <polygon points="107,110 113,110 110,32" fill="${color}" />
          <circle cx="110" cy="110" r="5" fill="#FFFFFF" />
        </g>
      </svg>

      <div class="gauge-reading">
        <div class="gauge-score-value" style="color: ${color};">${score}%</div>
        <div class="gauge-score-sublabel" data-i18n="card_risk_title">Crop Risk Score</div>
        <div class="gauge-badge ${levelClass}">${localizedLevel}</div>
      </div>
    </div>
  `;
}

function renderSHAPFactors(incContainerId, redContainerId, shapData) {
  const incContainer = document.getElementById(incContainerId);
  const redContainer = document.getElementById(redContainerId);

  if (!shapData) return;

  // 1. Factors Increasing Risk
  if (incContainer) {
    const incFactors = shapData.increasing_risk || [];
    if (incFactors.length === 0) {
      incContainer.innerHTML = `<p class="shap-empty" data-i18n="shap_empty_inc">${typeof getTranslation === 'function' ? getTranslation('shap_empty_inc') : 'No major risk factors.'}</p>`;
    } else {
      incContainer.innerHTML = incFactors.map(f => `
        <div class="shap-item shap-item-risk">
          <div class="shap-header">
            <span class="shap-label">
              <svg class="icon-warning" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
              </svg>
              ${f.label}
            </span>
            <span class="shap-val">${f.value}</span>
          </div>
          <div class="shap-bar-bg">
            <div class="shap-bar-fill shap-fill-risk" style="width: ${Math.min(100, Math.max(15, f.weight * 2.5))}%;"></div>
          </div>
          <div class="shap-desc">${f.description}</div>
        </div>
      `).join("");
    }
  }

  // 2. Factors Reducing Risk
  if (redContainer) {
    const redFactors = shapData.reducing_risk || [];
    if (redFactors.length === 0) {
      redContainer.innerHTML = `<p class="shap-empty" data-i18n="shap_empty_red">${typeof getTranslation === 'function' ? getTranslation('shap_empty_red') : 'Default safety buffer.'}</p>`;
    } else {
      redContainer.innerHTML = redFactors.map(f => `
        <div class="shap-item shap-item-safety">
          <div class="shap-header">
            <span class="shap-label">
              <svg class="icon-shield" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M10 1.944A11.954 11.954 0 012.166 5C2.056 5.649 2 6.319 2 7c0 5.225 3.34 9.67 8 11.317C14.66 16.67 18 12.225 18 7c0-.682-.057-1.35-.166-2.001A11.954 11.954 0 0110 1.944zM11 14a1 1 0 11-2 0 1 1 0 012 0zm0-7a1 1 0 10-2 0v3a1 1 0 102 0V7z" clip-rule="evenodd"/>
              </svg>
              ${f.label}
            </span>
            <span class="shap-val">${f.value}</span>
          </div>
          <div class="shap-bar-bg">
            <div class="shap-bar-fill shap-fill-safety" style="width: ${Math.min(100, Math.max(15, f.weight * 2.5))}%;"></div>
          </div>
          <div class="shap-desc">${f.description}</div>
        </div>
      `).join("");
    }
  }
}

/**
 * Render Target Progress & Revenue Gap Progress Bar
 */
function renderTargetProgressBar(containerId, currentRev, targetRev) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const pct = Math.min(150, Math.round((currentRev / Math.max(1, targetRev)) * 100));
  const isAchieved = currentRev >= targetRev;
  const gap = Math.max(0, targetRev - currentRev);
  const surplus = Math.max(0, currentRev - targetRev);

  const barColor = isAchieved ? "var(--risk-low)" : "var(--accent-gold)";
  const statusBadge = isAchieved 
    ? `<span class="gauge-badge badge-low">${typeof getTranslation === 'function' ? getTranslation('target_achieved_badge') : '✓ Target Achieved'}</span>`
    : `<span class="gauge-badge badge-medium">${typeof getTranslation === 'function' ? getTranslation('target_missed_badge') : '✕ Target Not Reached'}</span>`;

  container.innerHTML = `
    <div class="target-progress-box">
      <div class="target-progress-header">
        <div>
          <span class="target-pct-large" style="color: ${barColor};">${pct}%</span>
          <span class="target-pct-sub">of ₹${targetRev.toLocaleString("en-IN")} Goal</span>
        </div>
        <div>${statusBadge}</div>
      </div>
      <div class="target-bar-bg">
        <div class="target-bar-fill" style="width: ${Math.min(100, pct)}%; background-color: ${barColor};"></div>
      </div>
      <div class="target-stats-row">
        <div>
          <span class="text-muted">${typeof getTranslation === 'function' ? getTranslation('current_revenue_lbl') : 'Current'}:</span>
          <strong>₹${currentRev.toLocaleString("en-IN")}</strong>
        </div>
        <div>
          ${isAchieved 
            ? `<span style="color: var(--risk-low);">${typeof getTranslation === 'function' ? getTranslation('target_surplus_lbl') : 'Surplus'}: +₹${surplus.toLocaleString("en-IN")}</span>`
            : `<span style="color: var(--accent-gold);">${typeof getTranslation === 'function' ? getTranslation('target_gap_lbl') : 'Gap'}: ₹${gap.toLocaleString("en-IN")}</span>`
          }
        </div>
      </div>
    </div>
  `;
}

/**
 * Render Crop Portfolio Land Allocation & Contribution Bars
 */
function renderPortfolioAllocationBars(containerId, breakdown, totalArea) {
  const container = document.getElementById(containerId);
  if (!container || !breakdown || breakdown.length === 0) return;

  // Harmonious crop palette
  const colors = ["#10B981", "#3B82F6", "#F59E0B", "#EC4899", "#8B5CF6", "#14B8A6"];

  const stackedBarHtml = `
    <div class="portfolio-stacked-bar">
      ${breakdown.map((item, idx) => {
        const color = colors[idx % colors.length];
        const pct = item.area_percentage;
        return `
          <div class="stacked-bar-segment" style="width: ${pct}%; background-color: ${color};" title="${item.crop}: ${item.allocated_area_acres} Acres (${pct}%)">
            ${pct >= 12 ? `<span class="stacked-segment-label">${item.crop} (${pct}%)</span>` : ''}
          </div>
        `;
      }).join("")}
    </div>
  `;

  const legendHtml = `
    <div class="portfolio-legend-grid">
      ${breakdown.map((item, idx) => {
        const color = colors[idx % colors.length];
        return `
          <div class="portfolio-legend-item">
            <span class="legend-color-dot" style="background-color: ${color};"></span>
            <div>
              <div class="legend-crop-name">${item.crop}</div>
              <div class="legend-crop-sub">${item.allocated_area_acres} Acres • ${item.area_percentage}% of Farm</div>
            </div>
            <div class="legend-crop-rev">₹${item.total_revenue.toLocaleString("en-IN")}</div>
          </div>
        `;
      }).join("")}
    </div>
  `;

  container.innerHTML = stackedBarHtml + legendHtml;
}

/**
 * Render Scenario-Based Financial Resilience Radial Meter
 */
function renderFinancialResilienceMeter(containerId, score, tier, passed, total) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const clamped = Math.max(0, Math.min(100, score));
  let color = "#10B981";
  let tierBadgeClass = "badge-low";

  if (clamped < 40) {
    color = "#EF4444";
    tierBadgeClass = "badge-high";
  } else if (clamped < 70) {
    color = "#F59E0B";
    tierBadgeClass = "badge-medium";
  }

  // Circle circumference: 2 * PI * 42 = ~264
  const offset = 264 - (clamped / 100) * 264;

  container.innerHTML = `
    <div class="resilience-meter-wrapper">
      <svg class="resilience-svg" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="42" class="resilience-track" />
        <circle cx="50" cy="50" r="42" class="resilience-fill"
          style="stroke: ${color}; stroke-dasharray: 264; stroke-dashoffset: ${offset};" />
      </svg>
      <div class="resilience-center-content">
        <span class="resilience-score-num" style="color: ${color};">${score}</span>
        <span class="resilience-score-base">/ 100</span>
      </div>
    </div>
    <div class="resilience-rating-info text-center mt-2">
      <span class="gauge-badge ${tierBadgeClass}">${tier} RESILIENCE</span>
      <div class="text-muted mt-1" style="font-size: 13px;">${passed} of ${total} Scenarios Passed</div>
    </div>
  `;
}
