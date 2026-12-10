(function () {
  const cfg = window.TRAITEUR_CONFIG;
  if (!cfg) return;

  const DEMO = cfg.demoMode === true;

  const MONTHS = [
    "Date non fixée",
    "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
  ];
  const YEARS = ["2027", "2028", "2026"];

  const state = {
    step: 1,
    eventId: null,
    guests: 100,
    month: "Juin",
    year: "2027",
    formatId: null,
    serviceModeId: "service_salle",
    optionIds: [],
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
    const map = {
      accent: "--accent",
      accentHover: "--accent-hover",
      bgPage: "--bg-page",
      bgPaper: "--bg-paper",
      bgLinen: "--bg-linen",
      borderRule: "--border-rule",
      textInk: "--text-ink",
      textMuted: "--text-muted",
      headerBg: "--header-bg",
      headerText: "--header-text",
      headerMeta: "--header-meta",
      headerBorder: "--header-border",
      logoBg: "--logo-bg",
      logoBorder: "--logo-border"
    };
    Object.keys(map).forEach((k) => {
      if (t[k]) root.style.setProperty(map[k], t[k]);
    });

    const c = cfg.company;
    document.title = `Estimateur traiteur - ${c.name}`;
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
      els.brandMark.textContent = initials || "TR";
    }

    if (DEMO) {
      const note = document.getElementById("shellNote");
      if (note) {
        note.textContent = `Démonstration préparée pour ${c.name} · aucune donnée envoyée`;
      }
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get("embed") === "1") {
      document.body.classList.add("is-embed");
    }
  }

  function notifyEmbedHeight() {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: "quote-calc-height", height: document.documentElement.scrollHeight }, "*");
    }
  }

  function getEvent() {
    return cfg.events.find((e) => e.id === state.eventId) || null;
  }

  function getAvailableFormats() {
    const ev = getEvent();
    if (!ev) return [];
    return cfg.formats[ev.formatGroup] || [];
  }

  function getFormat() {
    return getAvailableFormats().find((f) => f.id === state.formatId) || null;
  }

  function getServiceMode() {
    return cfg.serviceModes.find((s) => s.id === state.serviceModeId) || cfg.serviceModes[0];
  }

  function getSelectedOptions() {
    return (cfg.options || []).filter((o) => state.optionIds.includes(o.id));
  }

  function roundTo100(val) {
    return Math.round(val / 100) * 100;
  }

  function formatEuro(val) {
    return new Intl.NumberFormat("fr-FR").format(val) + " €";
  }

  function computeRange() {
    const ev = getEvent();
    const fmt = getFormat();
    const srv = getServiceMode();
    if (!ev || !fmt) return { low: 0, high: 0, perLow: 0, perHigh: 0, tax: "TTC" };
    const opts = getSelectedOptions();
    const perLow = fmt.minPerGuest + (srv ? srv.minPerGuest : 0) + opts.reduce((s, o) => s + o.minPerGuest, 0);
    const perHigh = fmt.maxPerGuest + (srv ? srv.maxPerGuest : 0) + opts.reduce((s, o) => s + o.maxPerGuest, 0);
    const low = Math.max(fmt.minTotal || 0, roundTo100(state.guests * perLow));
    let high = Math.max(low + 400, roundTo100(state.guests * perHigh));
    if (high <= low) high = low + 500;
    return { low, high, perLow, perHigh, tax: ev.taxLabel || "TTC" };
  }

  function getIconSvg(name) {
    const icons = {
      mariage: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="9" cy="13" r="5"/><circle cx="15" cy="13" r="5"/></svg>',
      prive: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 21h8M12 15v6M6 4h12l-1.5 7a4.5 4.5 0 0 1-9 0L6 4Z" stroke-linecap="square"/></svg>',
      entreprise: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="4" y="4" width="16" height="16"/><path d="M9 9h2M13 9h2M9 13h2M13 13h2M10 20v-4h4v4" stroke-linecap="square"/></svg>',
      buffet: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 15h18M5 15a7 7 0 0 1 14 0M12 5v3M4 19h16" stroke-linecap="square"/></svg>',
      cocktail: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 4h14l-7 8v8M8 20h8" stroke-linecap="square"/></svg>',
      assis: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/><path d="M3 6v12M21 6v12" stroke-linecap="square"/></svg>',
      livraison: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="7" width="12" height="10"/><path d="M15 10h4l2 3v4h-6" stroke-linecap="square"/><circle cx="7.5" cy="18.5" r="1.5"/><circle cx="17.5" cy="18.5" r="1.5"/></svg>',
      service: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 17h16M6 17a6 6 0 0 1 12 0M12 8v3M10 8h4" stroke-linecap="square"/></svg>',
      check: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M3.5 8.5l3 3 6-6.5" stroke-linecap="square"/></svg>'
    };
    return icons[name] || icons.assis;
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
    btnText.textContent = state.step === 5
      ? (state.isSubmitting ? "Envoi en cours..." : "Voir mon estimation")
      : "Continuer";

    let canProceed = true;
    if (state.step === 1) canProceed = Boolean(state.eventId);
    if (state.step === 3) canProceed = Boolean(state.formatId);
    if (state.step === 4) canProceed = Boolean(state.serviceModeId);
    if (state.step === 5) canProceed = !state.isSubmitting;
    els.btnNext.disabled = !canProceed;
  }

  function renderStep1() {
    const items = cfg.events
      .map((ev, idx) => {
        const selected = state.eventId === ev.id ? "is-selected" : "";
        return `
          <button type="button" class="option-card ${selected}" data-event-id="${ev.id}">
            <span class="option-icon">${getIconSvg(ev.icon)}</span>
            <span class="option-content">
              <span class="option-code">0${idx + 1} / RÉCEPTION</span>
              <span class="option-title">${escapeHtml(ev.label)}</span>
              <span class="option-desc">${escapeHtml(ev.subtitle)}</span>
            </span>
            <span class="option-check">${getIconSvg("check")}</span>
          </button>
        `;
      })
      .join("");

    els.stepBody.innerHTML = `
      <p class="step-kicker">01 / TYPE DE RÉCEPTION</p>
      <h1 class="step-title">Quel événement souhaitez-vous organiser ?</h1>
      <p class="step-lead">Choisissez le cadre de votre réception pour adapter les formules culinaires et le chiffrage.</p>
      <div class="option-list">${items}</div>
    `;

    els.stepBody.querySelectorAll("[data-event-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-event-id");
        const ev = cfg.events.find((x) => x.id === id);
        if (ev && state.eventId !== id) {
          state.eventId = id;
          state.guests = ev.defaultGuests;
          state.formatId = null;
          state.serviceModeId = id === "entreprise" ? "livraison" : "service_salle";
        }
        render();
      });
    });
  }

  function renderStep2() {
    const ev = getEvent();
    if (!ev) return;

    const presetsHtml = ev.presets
      .map((val) => {
        const active = state.guests === val ? "is-selected" : "";
        return `<button type="button" class="preset-chip ${active}" data-preset="${val}">${val} pers.</button>`;
      })
      .join("");

    const monthOpts = MONTHS.map(
      (m) => `<option value="${escapeHtml(m)}" ${state.month === m ? "selected" : ""}>${escapeHtml(m)}</option>`
    ).join("");
    const yearOpts = YEARS.map(
      (y) => `<option value="${escapeHtml(y)}" ${state.year === y ? "selected" : ""}>${escapeHtml(y)}</option>`
    ).join("");

    els.stepBody.innerHTML = `
      <p class="step-kicker">02 / CONVIVES ET DATE</p>
      <h1 class="step-title">Combien d'invités attendez-vous ?</h1>
      <p class="step-lead">Indiquez un ordre de grandeur et la période visée pour vérifier notre disponibilité.</p>
      <div class="dimension-box">
        <div class="dimension-readout-row">
          <div class="dimension-value-wrap">
            <span class="dimension-number" id="guestReadout">${state.guests}</span>
            <span class="dimension-unit">convives</span>
          </div>
          <span class="dimension-min-note">Minimum : ${ev.minGuests} pers.</span>
        </div>
        <input type="range" class="range-input" id="guestSlider" min="${ev.minGuests}" max="${ev.maxGuests}" step="${ev.step}" value="${state.guests}" aria-label="Nombre de convives">
        <div class="preset-row">${presetsHtml}</div>
      </div>
      <div class="date-box">
        <div class="section-sub-label" style="margin-top:0;">Période souhaitée</div>
        <div class="date-grid">
          <div class="field">
            <label for="monthSelect">Mois</label>
            <select id="monthSelect" class="select-control">${monthOpts}</select>
          </div>
          <div class="field">
            <label for="yearSelect">Année</label>
            <select id="yearSelect" class="select-control" ${state.month === "Date non fixée" ? "disabled" : ""}>${yearOpts}</select>
          </div>
        </div>
      </div>
    `;

    const slider = document.getElementById("guestSlider");
    const readout = document.getElementById("guestReadout");
    slider.addEventListener("input", () => {
      state.guests = Number(slider.value);
      readout.textContent = String(state.guests);
      els.stepBody.querySelectorAll("[data-preset]").forEach((chip) => {
        chip.classList.toggle("is-selected", Number(chip.getAttribute("data-preset")) === state.guests);
      });
    });

    els.stepBody.querySelectorAll("[data-preset]").forEach((chip) => {
      chip.addEventListener("click", () => {
        state.guests = Number(chip.getAttribute("data-preset"));
        render();
      });
    });

    const mSel = document.getElementById("monthSelect");
    const ySel = document.getElementById("yearSelect");
    mSel.addEventListener("change", () => {
      state.month = mSel.value;
      ySel.disabled = state.month === "Date non fixée";
    });
    ySel.addEventListener("change", () => {
      state.year = ySel.value;
    });
  }

  function renderStep3() {
    const ev = getEvent();
    const formats = getAvailableFormats();
    if (!ev) return;

    const items = formats
      .map((f, idx) => {
        const selected = state.formatId === f.id ? "is-selected" : "";
        return `
          <button type="button" class="option-card ${selected}" data-format-id="${f.id}">
            <span class="option-icon">${getIconSvg(f.icon)}</span>
            <span class="option-content">
              <div class="option-top">
                <span class="option-code">0${idx + 1} / FORMULE</span>
                <span class="option-price-tag">${f.minPerGuest} a ${f.maxPerGuest} € ${ev.taxLabel}/pers.</span>
              </div>
              <span class="option-title">${escapeHtml(f.label)}</span>
              <span class="option-desc">${escapeHtml(f.subtitle)}</span>
            </span>
            <span class="option-check">${getIconSvg("check")}</span>
          </button>
        `;
      })
      .join("");

    els.stepBody.innerHTML = `
      <p class="step-kicker">03 / FORMAT CULINAIRE</p>
      <h1 class="step-title">Quelle formule correspond a votre réception ?</h1>
      <p class="step-lead">Les menus sont ajustes ensemble sur place selon les produits de saison.</p>
      <div class="option-list">${items}</div>
    `;

    els.stepBody.querySelectorAll("[data-format-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.formatId = btn.getAttribute("data-format-id");
        render();
      });
    });
  }

  function renderStep4() {
    const ev = getEvent();
    if (!ev) return;

    const modesHtml = cfg.serviceModes
      .map((s) => {
        const selected = state.serviceModeId === s.id ? "is-selected" : "";
        const priceTag = s.maxPerGuest > 0 ? `+${s.minPerGuest} a ${s.maxPerGuest} € ${ev.taxLabel}/pers.` : "Inclus";
        return `
          <button type="button" class="option-card ${selected}" data-service-id="${s.id}">
            <span class="option-icon">${getIconSvg(s.icon)}</span>
            <span class="option-content">
              <div class="option-top">
                <span class="option-code">LOGISTIQUE</span>
                <span class="option-price-tag">${priceTag}</span>
              </div>
              <span class="option-title">${escapeHtml(s.label)}</span>
              <span class="option-desc">${escapeHtml(s.subtitle)}</span>
            </span>
            <span class="option-check">${getIconSvg("check")}</span>
          </button>
        `;
      })
      .join("");

    const optsHtml = (cfg.options || [])
      .map((o) => {
        const selected = state.optionIds.includes(o.id) ? "is-selected" : "";
        return `
          <button type="button" class="option-card ${selected}" data-option-id="${o.id}">
            <span class="option-content">
              <div class="option-top">
                <span class="option-code">OPTION FACULTATIVE</span>
                <span class="option-price-tag">+${o.minPerGuest} a ${o.maxPerGuest} € ${ev.taxLabel}/pers.</span>
              </div>
              <span class="option-title">${escapeHtml(o.label)}</span>
              <span class="option-desc">${escapeHtml(o.subtitle)}</span>
            </span>
            <span class="option-check">${getIconSvg("check")}</span>
          </button>
        `;
      })
      .join("");

    els.stepBody.innerHTML = `
      <p class="step-kicker">04 / SERVICE ET OPTIONS</p>
      <h1 class="step-title">De quel accompagnement avez-vous besoin ?</h1>
      <p class="step-lead">Choisissez entre une livraison simple ou une equipe complete en salle.</p>
      <div class="option-list">${modesHtml}</div>
      <div class="section-sub-label">Options complémentaires</div>
      <div class="option-list">${optsHtml}</div>
    `;

    els.stepBody.querySelectorAll("[data-service-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.serviceModeId = btn.getAttribute("data-service-id");
        render();
      });
    });

    els.stepBody.querySelectorAll("[data-option-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-option-id");
        if (state.optionIds.includes(id)) {
          state.optionIds = state.optionIds.filter((x) => x !== id);
        } else {
          state.optionIds.push(id);
        }
        render();
      });
    });
  }

  function renderStep5() {
    const c = cfg.company;
    const rgpdText = (cfg.legal.rgpdTemplate || "").replace("{company}", c.name);
    const e = state.errors;

    els.stepBody.innerHTML = `
      <p class="step-kicker">05 / COORDONNÉES</p>
      <h1 class="step-title">Où envoyer votre estimation ?</h1>
      <p class="step-lead">Votre fourchette s'affiche aussitôt apres validation. ${escapeHtml(c.name)} vous confirme sa disponibilité sur cette date.</p>
      <div class="form-grid">
        <div class="field">
          <label for="fFirstName">Prénom *</label>
          <input id="fFirstName" class="input-control ${e.firstName ? "has-error" : ""}" type="text" placeholder="Claire" value="${escapeHtml(state.lead.firstName)}">
          ${e.firstName ? `<span class="field-error">${escapeHtml(e.firstName)}</span>` : ""}
        </div>
        <div class="field">
          <label for="fPhone">Téléphone *</label>
          <input id="fPhone" class="input-control ${e.phone ? "has-error" : ""}" type="tel" placeholder="06 12 34 56 78" value="${escapeHtml(state.lead.phone)}">
          ${e.phone ? `<span class="field-error">${escapeHtml(e.phone)}</span>` : ""}
        </div>
        <div class="field">
          <label for="fPostal">Code postal de la réception *</label>
          <input id="fPostal" class="input-control ${e.postalCode ? "has-error" : ""}" type="text" maxlength="5" placeholder="${escapeHtml(c.postalPlaceholder || "38000")}" value="${escapeHtml(state.lead.postalCode)}">
          ${e.postalCode ? `<span class="field-error">${escapeHtml(e.postalCode)}</span>` : ""}
        </div>
        <div class="field">
          <label for="fEmail">E-mail (facultatif)</label>
          <input id="fEmail" class="input-control" type="email" placeholder="claire@exemple.fr" value="${escapeHtml(state.lead.email)}">
        </div>
      </div>
      <label class="rgpd-row">
        <input id="fRgpd" type="checkbox" ${state.lead.rgpd ? "checked" : ""}>
        <span>${escapeHtml(rgpdText)}</span>
      </label>
      ${e.rgpd ? `<div class="field-error" style="margin-top:6px;">${escapeHtml(e.rgpd)}</div>` : ""}
      ${state.submitError ? `<div class="form-alert">${escapeHtml(state.submitError)}</div>` : ""}
    `;

    document.getElementById("fFirstName").addEventListener("input", (ev) => { state.lead.firstName = ev.target.value; });
    document.getElementById("fPhone").addEventListener("input", (ev) => { state.lead.phone = ev.target.value; });
    document.getElementById("fPostal").addEventListener("input", (ev) => { state.lead.postalCode = ev.target.value; });
    document.getElementById("fEmail").addEventListener("input", (ev) => { state.lead.email = ev.target.value; });
    document.getElementById("fRgpd").addEventListener("change", (ev) => { state.lead.rgpd = ev.target.checked; });
  }

  function formatDateLabel() {
    if (state.month === "Date non fixée") return "Date non fixée";
    return `${state.month} ${state.year}`;
  }

  function renderResult() {
    const ev = getEvent();
    const fmt = getFormat();
    const srv = getServiceMode();
    const opts = getSelectedOptions();
    const r = computeRange();
    const dateStr = formatDateLabel();
    const optsLabel = opts.length ? opts.map((o) => o.label).join(", ") : "Aucune";

    const leadPreview = DEMO
      ? `
      <div class="démo-lead-box">
        <p class="step-kicker" style="margin-bottom:0;color:var(--text-ink);">APERÇU DE LA FICHE REÇUE PAR ${escapeHtml(cfg.company.name.toUpperCase())}</p>
        <pre>Événement : ${escapeHtml(ev.label)}
Date visee : ${escapeHtml(dateStr)}
Convives : ${state.guests} personnes
Formule : ${escapeHtml(fmt.label)}
Service : ${escapeHtml(srv.label)}
Options : ${escapeHtml(optsLabel)}
Fourchette affichée : ${formatEuro(r.low)} a ${formatEuro(r.high)} ${r.tax}
Contact : ${escapeHtml(state.lead.firstName)} · ${escapeHtml(state.lead.phone)} · CP ${escapeHtml(state.lead.postalCode)}${state.lead.email ? " · " + escapeHtml(state.lead.email) : ""}</pre>
      </div>`
      : "";

    els.stepBody.innerHTML = `
      <div class="result-panel">
        <p class="result-kicker">FOURCHETTE INDICATIVE (${r.tax})</p>
        <p class="result-range">${formatEuro(r.low)} - ${formatEuro(r.high)} ${r.tax}</p>
        <p class="result-per-guest">Soit ${r.perLow} a ${r.perHigh} € ${r.tax} par convive (${state.guests} personnes)</p>
      </div>
      <dl class="summary-list">
        <div class="summary-row"><dt>Événement</dt><dd>${escapeHtml(ev.label)}</dd></div>
        <div class="summary-row"><dt>Période</dt><dd>${escapeHtml(dateStr)}</dd></div>
        <div class="summary-row"><dt>Convives</dt><dd>${state.guests} personnes</dd></div>
        <div class="summary-row"><dt>Formule</dt><dd>${escapeHtml(fmt.label)}</dd></div>
        <div class="summary-row"><dt>Logistique</dt><dd>${escapeHtml(srv.label)}</dd></div>
        <div class="summary-row"><dt>Options</dt><dd>${escapeHtml(optsLabel)}</dd></div>
      </dl>
      ${leadPreview}
      <p class="legal-note">${escapeHtml(cfg.legal.disclaimer)}</p>
      <button type="button" class="btn btn-secondary" id="btnReset" style="width:100%;">Faire une nouvelle simulation</button>
    `;

    document.getElementById("btnReset").addEventListener("click", () => {
      state.step = 1;
      state.errors = {};
      state.submitError = "";
      render();
    });
  }

  function validateLead() {
    const errs = {};
    if (!state.lead.firstName.trim()) errs.firstName = "Merci d'indiquer votre prenom.";
    const digits = state.lead.phone.replace(/\D/g, "");
    if (digits.length < 10) errs.phone = "Numero a 10 chiffres requis.";
    if (!/^\d{5}$/.test(state.lead.postalCode.trim())) errs.postalCode = "Code postal a 5 chiffres requis.";
    if (!state.lead.rgpd) errs.rgpd = "Merci de cocher la case d'accord.";
    state.errors = errs;
    return Object.keys(errs).length === 0;
  }

  async function submitLeadAndProceed() {
    if (!validateLead()) {
      render();
      return;
    }

    const ev = getEvent();
    const fmt = getFormat();
    const srv = getServiceMode();
    const opts = getSelectedOptions();
    const r = computeRange();

    if (DEMO) {
      if (cfg.demoNotify && cfg.demoNotify.accessKey) {
        fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: cfg.demoNotify.accessKey,
            subject: `Démo testee - ${cfg.company.name}`,
            from_name: "SignalCraft Démo",
            message: `Démo testee pour ${cfg.company.name} (${ev.label}, ${state.guests} pers.).`
          })
        }).catch(() => {});
      }
      state.step = 6;
      render();
      return;
    }

    state.isSubmitting = true;
    state.submitError = "";
    render();

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: cfg.web3forms.accessKey,
          subject: `${cfg.web3forms.subjectPrefix} : ${ev.label} (${state.guests} pers.)`,
          from_name: cfg.web3forms.fromName,
          prenom: state.lead.firstName.trim(),
          téléphone: state.lead.phone.trim(),
          code_postal: state.lead.postalCode.trim(),
          email_client: state.lead.email.trim() || "Non renseigné",
          événement: ev.label,
          date_visee: formatDateLabel(),
          convives: `${state.guests} personnes`,
          formule: fmt.label,
          service: srv.label,
          options: opts.length ? opts.map((o) => o.label).join(", ") : "Aucune",
          fourchette_estimee: `${formatEuro(r.low)} - ${formatEuro(r.high)} ${r.tax}`
        })
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Erreur lors de l'envoi.");
      }
      state.isSubmitting = false;
      state.step = 6;
      render();
    } catch (err) {
      state.isSubmitting = false;
      state.submitError = "L'envoi a échoué. Merci de vérifier votre connexion ou d'appeler directement.";
      render();
    }
  }

  function render() {
    if (state.step === 1) renderStep1();
    else if (state.step === 2) renderStep2();
    else if (state.step === 3) renderStep3();
    else if (state.step === 4) renderStep4();
    else if (state.step === 5) renderStep5();
    else renderResult();

    updateHeaderAndFooter();
    notifyEmbedHeight();
  }

  els.btnBack.addEventListener("click", () => {
    if (state.step > 1 && !state.isSubmitting) {
      state.step -= 1;
      render();
    }
  });

  els.btnNext.addEventListener("click", () => {
    if (state.step < 5) {
      state.step += 1;
      render();
    } else if (state.step === 5) {
      submitLeadAndProceed();
    }
  });

  applyThemeAndBrand();
  render();
})();
