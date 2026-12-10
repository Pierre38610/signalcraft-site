(function () {
  const cfg = window.CALC_CONFIG;
  if (!cfg) return;

  // Mode démo (démos prospects) : aucune donnée saisie n'est envoyée ;
  // l'écran final montre la fiche que l'entreprise recevrait par e-mail.
  const DEMO = cfg.demoMode === true;

  const state = {
    step: 1,
    projectId: null,
    dimension: 30,
    tierKey: null,
    timelineId: null,
    lead: {
      firstName: "",
      phone: "",
      postalCode: "",
      email: "",
      rgpd: false
    },
    errors: {},
    submitError: "",
    isSubmitting: false
  };

  const els = {
    card: document.getElementById("calcCard"),
    progressTrack: document.getElementById("progressTrack"),
    progressFill: document.getElementById("progressFill"),
    brandMark: document.getElementById("brandMark"),
    brandName: document.getElementById("brandName"),
    brandMeta: document.getElementById("brandMeta"),
    stepBadge: document.getElementById("stepBadge"),
    stepBody: document.getElementById("stepBody"),
    actionBar: document.getElementById("actionBar"),
    btnBack: document.getElementById("btnBack"),
    btnNext: document.getElementById("btnNext")
  };

  function applyThemeAndBrand() {
    const t = cfg.theme || {};
    const root = document.documentElement;
    if (t.accent) root.style.setProperty("--accent", t.accent);
    if (t.accentHover) root.style.setProperty("--accent-hover", t.accentHover);
    if (t.bgPage) root.style.setProperty("--bg-page", t.bgPage);
    if (t.bgPaper) root.style.setProperty("--bg-paper", t.bgPaper);
    if (t.bgLinen) root.style.setProperty("--bg-linen", t.bgLinen);
    if (t.borderRule) root.style.setProperty("--border-rule", t.borderRule);
    if (t.textInk) root.style.setProperty("--text-ink", t.textInk);
    if (t.textMuted) root.style.setProperty("--text-muted", t.textMuted);
    if (t.headerBg) root.style.setProperty("--header-bg", t.headerBg);
    if (t.headerText) root.style.setProperty("--header-text", t.headerText);
    if (t.headerMeta) root.style.setProperty("--header-meta", t.headerMeta);
    if (t.headerBorder) root.style.setProperty("--header-border", t.headerBorder);
    if (t.headerBadgeBg) root.style.setProperty("--header-badge-bg", t.headerBadgeBg);
    if (t.headerBadgeText) root.style.setProperty("--header-badge-text", t.headerBadgeText);
    if (t.headerBadgeBorder) root.style.setProperty("--header-badge-border", t.headerBadgeBorder);
    if (t.logoBg) root.style.setProperty("--logo-bg", t.logoBg);
    if (t.logoBorder) root.style.setProperty("--logo-border", t.logoBorder);

    const c = cfg.company;
    document.title = `Estimateur de projet — ${c.name}`;
    els.brandName.textContent = c.name;
    els.brandMeta.textContent = `${c.city} (${c.department}) · Devis indicatif`;

    if (c.logoUrl) {
      const img = document.createElement("img");
      img.src = c.logoUrl;
      img.alt = c.name;
      els.brandMark.textContent = "";
      els.brandMark.classList.add("has-logo");
      els.brandMark.appendChild(img);
    } else {
      const initials = c.name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join("");
      els.brandMark.textContent = initials || "DE";
    }

    if (DEMO) {
      document.body.classList.add("is-demo");
      const note = document.getElementById("shellNote");
      if (note) {
        note.textContent = `Démonstration préparée pour ${c.name} · les coordonnées saisies ne sont envoyées à personne`;
      }
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get("embed") === "1") {
      document.body.classList.add("is-embed");
    }
  }

  function notifyEmbedHeight() {
    if (window.parent && window.parent !== window) {
      const height = document.documentElement.scrollHeight;
      window.parent.postMessage({ type: "quote-calc-height", height }, "*");
    }
  }

  function getProject() {
    return cfg.projects.find((p) => p.id === state.projectId) || null;
  }

  function getTimeline() {
    return cfg.timelines.find((t) => t.id === state.timelineId) || null;
  }

  function roundTo100(value) {
    return Math.round(value / 100) * 100;
  }

  function formatEuro(value) {
    return new Intl.NumberFormat("fr-FR").format(value) + " €";
  }

  function computeRange() {
    const project = getProject();
    if (!project || !state.tierKey) return { low: 0, high: 0 };
    const tier = project.tiers[state.tierKey];
    const low = Math.max(project.minTotal, roundTo100(state.dimension * tier.min));
    let high = Math.max(low + 600, roundTo100(state.dimension * tier.max));
    if (high <= low) high = low + 800;
    return { low, high };
  }

  function getIconSvg(name) {
    const icons = {
      terrasse:
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 7h18M3 12h18M3 17h18M7 7v10M17 7v10" stroke-linecap="square"/></svg>',
      cloture:
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 20V6l2-2 2 2v14M15 20V6l2-2 2 2v14M4 10h16M4 15h16" stroke-linecap="square"/></svg>',
      maconnerie:
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="5" width="8" height="6"/><rect x="13" y="5" width="8" height="6"/><rect x="7" y="13" width="10" height="6"/></svg>',
      jardin:
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 20v-8M12 12c0-4 3-7 7-7 0 4-3 7-7 7ZM12 14c0-3.5-2.5-6-6-6 0 3.5 2.5 6 6 6Z" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      piscine:
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 16c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M3 20c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M8 12V6a2 2 0 0 1 2-2h1M15 12V6a2 2 0 0 1 2-2h1M8 9h7" stroke-linecap="round"/></svg>',
      pergola:
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 7h18M5 7v13M19 7v13M7 4l5-1 5 1M8 7v3M12 7v3M16 7v3" stroke-linecap="square"/></svg>',
      elagage:
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 21V9M12 14l5-4M12 11L7 7M12 9c-3 0-5-2-5-4.5 2.5 0 4.5 1.5 5 4.5ZM12 9c3 0 5-2 5-4.5-2.5 0-4.5 1.5-5 4.5Z" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      check:
        '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M3.5 8.5l3 3 6-6.5" stroke-linecap="square"/></svg>'
    };
    return icons[name] || icons.terrasse;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function updateHeaderAndFooter() {
    const isResult = state.step === 6;
    const pct = isResult ? 100 : state.step * 20;
    els.progressFill.style.width = `${pct}%`;
    els.progressTrack.setAttribute("aria-valuenow", String(pct));
    els.stepBadge.textContent = isResult ? "ESTIMATION" : `ÉTAPE 0${state.step} / 05`;

    if (isResult) {
      els.actionBar.style.display = "none";
      return;
    }

    els.actionBar.style.display = "flex";
    els.btnBack.classList.toggle("is-hidden", state.step === 1);
    els.btnBack.disabled = state.isSubmitting;

    const btnText = els.btnNext.querySelector("span");
    if (state.step === 5) {
      btnText.textContent = state.isSubmitting ? "Envoi en cours..." : "Voir mon estimation";
    } else {
      btnText.textContent = "Continuer";
    }

    let canProceed = true;
    if (state.step === 1) canProceed = Boolean(state.projectId);
    if (state.step === 3) canProceed = Boolean(state.tierKey);
    if (state.step === 4) canProceed = Boolean(state.timelineId);
    if (state.step === 5) canProceed = !state.isSubmitting;
    els.btnNext.disabled = !canProceed;
  }

  function renderStep1() {
    const items = cfg.projects
      .map((p, idx) => {
        const selected = state.projectId === p.id ? "is-selected" : "";
        return `
          <button type="button" class="option-card ${selected}" data-project-id="${p.id}">
            <span class="option-icon">${getIconSvg(p.icon)}</span>
            <span class="option-content">
              <span class="option-code">0${idx + 1} / PRESTATION</span>
              <span class="option-title">${escapeHtml(p.label)}</span>
              <span class="option-desc">${escapeHtml(p.subtitle)}</span>
            </span>
            <span class="option-check">${getIconSvg("check")}</span>
          </button>
        `;
      })
      .join("");

    els.stepBody.innerHTML = `
      <p class="step-kicker">01 / TYPE DE PROJET</p>
      <h1 class="step-title">Quel aménagement souhaitez-vous chiffrer ?</h1>
      <p class="step-lead">Sélectionnez la prestation principale pour adapter les critères de surface et de matériaux.</p>
      <div class="option-list">${items}</div>
    `;

    els.stepBody.querySelectorAll("[data-project-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-project-id");
        const proj = cfg.projects.find((p) => p.id === id);
        if (state.projectId !== id && proj) {
          state.projectId = id;
          state.dimension = proj.defaultValue;
        }
        render();
      });
    });
  }

  function renderStep2() {
    const project = getProject();
    if (!project) return;
    const pct = ((state.dimension - project.min) / (project.max - project.min)) * 100;

    const presetsHtml = project.presets
      .map((val) => {
        const active = state.dimension === val ? "is-selected" : "";
        return `<button type="button" class="preset-chip ${active}" data-preset="${val}">${val} ${escapeHtml(project.unit)}</button>`;
      })
      .join("");

    els.stepBody.innerHTML = `
      <p class="step-kicker">02 / DIMENSIONNEMENT</p>
      <h1 class="step-title">${escapeHtml(project.unitLabel)}</h1>
      <p class="step-lead">Ajustez approximativement votre ${escapeHtml(project.label.toLowerCase())}. Un relevé précis sera fait sur place.</p>
      <div class="dimension-box">
        <div class="dimension-readout-row">
          <div class="dimension-value-wrap">
            <span class="dimension-number" id="dimReadout">${state.dimension}</span>
            <span class="dimension-unit">${escapeHtml(project.unit)}</span>
          </div>
          <div class="stepper-group">
            <button type="button" class="stepper-btn" id="dimMinus" aria-label="Diminuer">−</button>
            <button type="button" class="stepper-btn" id="dimPlus" aria-label="Augmenter">+</button>
          </div>
        </div>
        <div class="slider-wrap">
          <input
            type="range"
            class="range-input"
            id="dimSlider"
            min="${project.min}"
            max="${project.max}"
            step="${project.step}"
            value="${state.dimension}"
            style="--slider-pct: ${pct}%"
            aria-label="${escapeHtml(project.unitLabel)}"
          >
        </div>
        <div class="slider-bounds">
          <span>${project.min} ${escapeHtml(project.unit)}</span>
          <span>${project.max} ${escapeHtml(project.unit)}</span>
        </div>
        <div class="preset-row">${presetsHtml}</div>
      </div>
    `;

    const slider = document.getElementById("dimSlider");
    const readout = document.getElementById("dimReadout");
    const minus = document.getElementById("dimMinus");
    const plus = document.getElementById("dimPlus");

    function syncDim(newVal) {
      const clamped = Math.max(project.min, Math.min(project.max, newVal));
      state.dimension = clamped;
      readout.textContent = String(clamped);
      slider.value = String(clamped);
      const nextPct = ((clamped - project.min) / (project.max - project.min)) * 100;
      slider.style.setProperty("--slider-pct", `${nextPct}%`);
      minus.disabled = clamped <= project.min;
      plus.disabled = clamped >= project.max;
      els.stepBody.querySelectorAll("[data-preset]").forEach((chip) => {
        chip.classList.toggle("is-selected", Number(chip.getAttribute("data-preset")) === clamped);
      });
    }

    minus.disabled = state.dimension <= project.min;
    plus.disabled = state.dimension >= project.max;

    slider.addEventListener("input", (e) => syncDim(Number(e.target.value)));
    minus.addEventListener("click", () => syncDim(state.dimension - project.step));
    plus.addEventListener("click", () => syncDim(state.dimension + project.step));
    els.stepBody.querySelectorAll("[data-preset]").forEach((chip) => {
      chip.addEventListener("click", () => syncDim(Number(chip.getAttribute("data-preset"))));
    });
  }

  function renderStep3() {
    const project = getProject();
    if (!project) return;
    const keys = ["standard", "confort", "premium"];
    const cards = keys
      .map((k, idx) => {
        const tier = project.tiers[k];
        const selected = state.tierKey === k ? "is-selected" : "";
        return `
          <button type="button" class="option-card ${selected}" data-tier="${k}">
            <span class="option-content">
              <span class="option-code">0${idx + 1} / ${escapeHtml(tier.label.toUpperCase())}</span>
              <span class="option-title">Gamme ${escapeHtml(tier.label)}</span>
              <span class="option-desc">${escapeHtml(tier.description)}</span>
            </span>
            <span class="option-check">${getIconSvg("check")}</span>
          </button>
        `;
      })
      .join("");

    els.stepBody.innerHTML = `
      <p class="step-kicker">03 / NIVEAU DE GAMME</p>
      <h1 class="step-title">Quel niveau de finition recherchez-vous ?</h1>
      <p class="step-lead">Pour votre projet (${escapeHtml(project.label.toLowerCase())}, ${state.dimension} ${escapeHtml(project.unit)}), choisissez le niveau de matériaux.</p>
      <div class="option-list">${cards}</div>
    `;

    els.stepBody.querySelectorAll("[data-tier]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.tierKey = btn.getAttribute("data-tier");
        render();
      });
    });
  }

  function renderStep4() {
    const cards = cfg.timelines
      .map((tl, idx) => {
        const selected = state.timelineId === tl.id ? "is-selected" : "";
        return `
          <button type="button" class="option-card ${selected}" data-timeline="${tl.id}">
            <span class="option-content">
              <span class="option-code">0${idx + 1} / ÉCHÉANCE</span>
              <span class="option-title">${escapeHtml(tl.label)}</span>
              <span class="option-desc">${escapeHtml(tl.detail)}</span>
            </span>
            <span class="option-check">${getIconSvg("check")}</span>
          </button>
        `;
      })
      .join("");

    els.stepBody.innerHTML = `
      <p class="step-kicker">04 / ÉCHÉANCE DU PROJET</p>
      <h1 class="step-title">À quelle période souhaitez-vous démarrer ?</h1>
      <p class="step-lead">Cette information permet à l'équipe d'organiser les créneaux de visite technique.</p>
      <div class="option-list">${cards}</div>
    `;

    els.stepBody.querySelectorAll("[data-timeline]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.timelineId = btn.getAttribute("data-timeline");
        render();
      });
    });
  }

  function renderStep5() {
    const project = getProject();
    const timeline = getTimeline();
    const tier = project && state.tierKey ? project.tiers[state.tierKey] : null;
    const rgpdText = DEMO
      ? `Mode démonstration : rien n'est envoyé. Sur le site de ${cfg.company.name}, ces informations lui seraient transmises pour vous recontacter.`
      : cfg.legal.rgpdTemplate.replace("{company}", cfg.company.name);

    const alertHtml = state.submitError
      ? `<div class="form-alert" role="alert">${escapeHtml(state.submitError)}</div>`
      : "";

    els.stepBody.innerHTML = `
      <p class="step-kicker">05 / COORDONNÉES</p>
      <h1 class="step-title">Votre estimation est prête</h1>
      <p class="step-lead">Renseignez vos coordonnées pour afficher immédiatement votre fourchette budgétaire indicative.</p>

      <div class="summary-strip">
        <span>${escapeHtml(project ? project.label : "")}</span>
        <span>·</span>
        <span>${state.dimension} ${escapeHtml(project ? project.unit : "")}</span>
        <span>·</span>
        <span>Gamme ${escapeHtml(tier ? tier.label : "")}</span>
        <span>·</span>
        <span>${escapeHtml(timeline ? timeline.label : "")}</span>
      </div>

      <form class="lead-form" id="leadForm" novalidate>
        ${alertHtml}
        <input type="checkbox" name="botcheck" id="botcheck" class="honeypot-field" tabindex="-1" autocomplete="off">

        <div class="field-grid">
          <div class="field">
            <label class="field-label" for="firstName">Prénom *</label>
            <input
              class="field-input ${state.errors.firstName ? "is-invalid" : ""}"
              id="firstName"
              name="firstName"
              type="text"
              autocomplete="given-name"
              placeholder="Ex. Thomas"
              value="${escapeHtml(state.lead.firstName)}"
              required
            >
            <span class="field-error">${escapeHtml(state.errors.firstName || "")}</span>
          </div>

          <div class="field">
            <label class="field-label" for="phone">Téléphone *</label>
            <input
              class="field-input ${state.errors.phone ? "is-invalid" : ""}"
              id="phone"
              name="phone"
              type="tel"
              inputmode="tel"
              autocomplete="tel"
              placeholder="06 12 34 56 78"
              value="${escapeHtml(state.lead.phone)}"
              required
            >
            <span class="field-error">${escapeHtml(state.errors.phone || "")}</span>
          </div>
        </div>

        <div class="field-grid">
          <div class="field">
            <label class="field-label" for="postalCode">Code postal du chantier *</label>
            <input
              class="field-input ${state.errors.postalCode ? "is-invalid" : ""}"
              id="postalCode"
              name="postalCode"
              type="text"
              inputmode="numeric"
              autocomplete="postal-code"
              maxlength="5"
              placeholder="${escapeHtml(cfg.company.postalPlaceholder || ((cfg.company.department || "49") + "000"))}"
              value="${escapeHtml(state.lead.postalCode)}"
              required
            >
            <span class="field-error">${escapeHtml(state.errors.postalCode || "")}</span>
          </div>

          <div class="field">
            <label class="field-label" for="email">E-mail <span class="field-optional">(optionnel)</span></label>
            <input
              class="field-input ${state.errors.email ? "is-invalid" : ""}"
              id="email"
              name="email"
              type="email"
              inputmode="email"
              autocomplete="email"
              placeholder="vous@exemple.fr"
              value="${escapeHtml(state.lead.email)}"
            >
            <span class="field-error">${escapeHtml(state.errors.email || "")}</span>
          </div>
        </div>

        <label class="rgpd-box ${state.errors.rgpd ? "is-invalid" : ""}" for="rgpdConsent">
          <input
            class="rgpd-checkbox"
            id="rgpdConsent"
            type="checkbox"
            ${state.lead.rgpd ? "checked" : ""}
            required
          >
          <span class="rgpd-text">${escapeHtml(rgpdText)}</span>
        </label>
        <span class="field-error">${escapeHtml(state.errors.rgpd || "")}</span>
      </form>
    `;

    const bindInput = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", (e) => {
        state.lead[key] = e.target.value;
        if (state.errors[key]) {
          delete state.errors[key];
          el.classList.remove("is-invalid");
          const errEl = el.parentElement.querySelector(".field-error");
          if (errEl) errEl.textContent = "";
        }
      });
    };

    bindInput("firstName", "firstName");
    bindInput("phone", "phone");
    bindInput("postalCode", "postalCode");
    bindInput("email", "email");

    const rgpdEl = document.getElementById("rgpdConsent");
    rgpdEl.addEventListener("change", (e) => {
      state.lead.rgpd = e.target.checked;
      if (state.errors.rgpd && state.lead.rgpd) {
        delete state.errors.rgpd;
        renderStep5();
      }
    });

    document.getElementById("leadForm").addEventListener("submit", (e) => {
      e.preventDefault();
      handleSubmitLead();
    });
  }

  function renderDemoLeadPreview(project, tier, timeline, range) {
    const email = state.lead.email.trim() || "Non renseigné";
    const rows = [
      ["Prénom", state.lead.firstName.trim()],
      ["Téléphone", state.lead.phone.trim()],
      ["E-mail", email],
      ["Code postal", state.lead.postalCode.trim()],
      ["Projet", project ? project.label : ""],
      ["Dimension", project ? `${state.dimension} ${project.unit}` : ""],
      ["Gamme", tier ? tier.label : ""],
      ["Échéance", timeline ? timeline.label : ""],
      ["Priorité de rappel", timeline ? timeline.priority : ""],
      ["Fourchette annoncée", `${formatEuro(range.low)} – ${formatEuro(range.high)} TTC`]
    ];
    return `
      <div class="demo-lead">
        <p class="demo-lead-kicker">MODE DÉMONSTRATION · AUCUN ENVOI</p>
        <p class="demo-lead-title">Voici la fiche que ${escapeHtml(cfg.company.name)} recevrait par e-mail :</p>
        <p class="demo-lead-subject">Objet : ${escapeHtml(cfg.web3forms.subjectPrefix || "Nouveau lead")} — ${escapeHtml(project ? project.label : "")} (${escapeHtml(state.lead.postalCode.trim())})</p>
        <dl class="result-grid demo-lead-grid">
          ${rows.map(([k, v]) => `<div class="result-row"><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`).join("")}
        </dl>
      </div>`;
  }

  function renderResult() {
    const project = getProject();
    const timeline = getTimeline();
    const tier = project && state.tierKey ? project.tiers[state.tierKey] : null;
    const range = computeRange();

    els.stepBody.innerHTML = `
      <p class="step-kicker">RÉSULTAT DE LA SIMULATION</p>
      <h1 class="step-title">Fourchette budgétaire indicative</h1>

      <div class="result-panel">
        <div class="result-label">Budget estimé (fourniture & pose)</div>
        <div class="result-range">Entre ${formatEuro(range.low)} et ${formatEuro(range.high)} TTC</div>
        <p class="result-disclaimer"><strong>${escapeHtml(cfg.legal.disclaimer)}</strong></p>
        ${DEMO ? `<p class="result-disclaimer">Démonstration : prix d'exemple, remplacés par les tarifs de ${escapeHtml(cfg.company.name)} à la mise en place.</p>` : ""}
      </div>

      <dl class="result-grid">
        <div class="result-row"><dt>Prestation</dt><dd>${escapeHtml(project ? project.label : "")}</dd></div>
        <div class="result-row"><dt>Dimensionnement</dt><dd>${state.dimension} ${escapeHtml(project ? project.unit : "")}</dd></div>
        <div class="result-row"><dt>Niveau de gamme</dt><dd>${escapeHtml(tier ? tier.label : "")}</dd></div>
        <div class="result-row"><dt>Échéance souhaitée</dt><dd>${escapeHtml(timeline ? timeline.label : "")}</dd></div>
        <div class="result-row"><dt>Code postal</dt><dd>${escapeHtml(state.lead.postalCode)}</dd></div>
      </dl>

      ${DEMO ? renderDemoLeadPreview(project, tier, timeline, range) : `<div class="result-confirm">
        Merci ${escapeHtml(state.lead.firstName.trim())}. Votre demande a bien été transmise à <strong>${escapeHtml(cfg.company.name)}</strong> pour un rappel au <strong>${escapeHtml(state.lead.phone.trim())}</strong>.
      </div>`}

      <div class="result-actions">
        <button type="button" class="btn btn-secondary" id="btnReset" style="width: 100%;">
          Faire une autre simulation
        </button>
      </div>
    `;

    document.getElementById("btnReset").addEventListener("click", () => {
      state.step = 1;
      state.projectId = null;
      state.tierKey = null;
      state.timelineId = null;
      state.errors = {};
      state.submitError = "";
      render();
    });
  }

  function validateLead() {
    const errors = {};
    const firstName = state.lead.firstName.trim();
    const phoneDigits = state.lead.phone.replace(/\D/g, "");
    const postal = state.lead.postalCode.trim();
    const email = state.lead.email.trim();

    if (firstName.length < 2) errors.firstName = "Indiquez votre prénom.";
    if (phoneDigits.length < 10) errors.phone = "Numéro de téléphone invalide (10 chiffres min.).";
    if (!/^\d{5}$/.test(postal)) errors.postalCode = "Code postal à 5 chiffres requis.";
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Adresse e-mail invalide.";
    if (!state.lead.rgpd) errors.rgpd = "Le consentement RGPD est obligatoire pour afficher l'estimation.";

    state.errors = errors;
    return Object.keys(errors).length === 0;
  }

  // Démo : signal facultatif « démo testée » vers la boîte pro, sans aucune donnée personnelle.
  function notifyDemoTest() {
    const key = (cfg.demoNotify && cfg.demoNotify.accessKey ? cfg.demoNotify.accessKey : "").trim();
    if (!key) return;
    const project = getProject();
    const range = computeRange();
    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: key,
        subject: `Démo testée — ${cfg.company.name}`,
        from_name: "Démos simulateur",
        Demo: cfg.company.name,
        Prestation: project ? project.label : "",
        Dimension: project ? `${state.dimension} ${project.unit}` : "",
        Fourchette: `${formatEuro(range.low)} – ${formatEuro(range.high)}`,
        Page_source: window.location.href
      })
    }).catch(() => {});
  }

  async function handleSubmitLead() {
    if (state.isSubmitting) return;
    state.submitError = "";

    if (!validateLead()) {
      render();
      return;
    }

    const botcheck = document.getElementById("botcheck");
    if (botcheck && botcheck.checked) {
      state.submitError = "Envoi bloqué par la protection anti-spam.";
      render();
      return;
    }

    if (DEMO) {
      notifyDemoTest();
      state.step = 6;
      render();
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    const accessKey = (cfg.web3forms && cfg.web3forms.accessKey ? cfg.web3forms.accessKey : "").trim();
    if (!accessKey) {
      state.submitError = "Clé Web3Forms manquante dans config.js. Impossible d'envoyer la demande.";
      render();
      return;
    }

    const project = getProject();
    const timeline = getTimeline();
    const tier = project.tiers[state.tierKey];
    const range = computeRange();
    const rangeStr = `Entre ${formatEuro(range.low)} et ${formatEuro(range.high)} TTC`;

    state.isSubmitting = true;
    updateHeaderAndFooter();

    const emailVal = state.lead.email.trim();
    const payload = {
      access_key: accessKey,
      subject: `${cfg.web3forms.subjectPrefix || "Nouveau lead"} — ${project.label} (${state.lead.postalCode.trim()})`,
      from_name: cfg.web3forms.fromName || cfg.company.name,
      Entreprise: cfg.company.name,
      Prenom: state.lead.firstName.trim(),
      Telephone: state.lead.phone.trim(),
      Email: emailVal || "Non renseigné",
      Code_Postal: state.lead.postalCode.trim(),
      Type_de_projet: project.label,
      Dimension: `${state.dimension} ${project.unit}`,
      Niveau_de_gamme: tier.label,
      Echeance: timeline.label,
      Priorite_rappel: timeline.priority,
      Fourchette_estimee_TTC: rangeStr,
      Consentement_RGPD: "Accepté",
      Page_source: window.location.href
    };
    if (emailVal) {
      payload.replyto = emailVal;
    }

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Échec de l'envoi Web3Forms.");
      }
      state.isSubmitting = false;
      state.step = 6;
      render();
      window.scrollTo({ top: 0, behavior: "instant" });
    } catch (err) {
      state.isSubmitting = false;
      state.submitError = `L'envoi n'a pas pu aboutir (${err.message || "erreur réseau"}). Réessayez dans un instant.`;
      render();
    }
  }

  function render() {
    updateHeaderAndFooter();
    if (state.step === 1) renderStep1();
    else if (state.step === 2) renderStep2();
    else if (state.step === 3) renderStep3();
    else if (state.step === 4) renderStep4();
    else if (state.step === 5) renderStep5();
    else renderResult();

    notifyEmbedHeight();
  }

  els.btnBack.addEventListener("click", () => {
    if (state.step > 1 && state.step <= 5) {
      state.step -= 1;
      state.submitError = "";
      render();
    }
  });

  els.btnNext.addEventListener("click", () => {
    if (state.step < 5) {
      state.step += 1;
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (state.step === 5) {
      handleSubmitLead();
    }
  });

  applyThemeAndBrand();
  render();
})();
