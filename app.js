/* ==========================================================================
   app.js
   全球半導體產業地圖的互動控制程式（v0.4 精簡互動版）
   --------------------------------------------------------------------------
   結合三大減壓設計：
   1. 全幅世界地圖預設展開，圖例與連線列表收納於「ⓘ 圖例與連線」氣泡中
   2. 右側資訊側欄採滑出式抽屜設計（點擊國家／連線，或滑鼠移至右側邊緣即展開）
   3. 國家側欄內部切分為 3 個分頁籤（產業定位／代表企業／合作與來源），減少視覺疲勞
   ========================================================================== */

(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const MAP_DATA = window.WORLD_MAP_DATA;
  const APP_DATA = window.SEMICONDUCTOR_DATA;

  if (!MAP_DATA || !APP_DATA) {
    console.error("缺少地圖資料或研究資料檔案，請確認 world-map-data.js 與 data.js 已正確載入。");
    return;
  }

  /* ------------------------------------------------------------------------
     應用程式狀態
     ------------------------------------------------------------------------ */
  const state = {
    selectedType: "overview", // "overview" | "country" | "relation"
    selectedId: null,
    activeView: "map", // "map" | "chain" | "sources"
    activeCountryTab: "positioning", // "positioning" | "companies" | "cooperation"
    isDrawerOpen: false,
    activePreset: "global",
    transform: {
      scale: 1,
      tx: 0,
      ty: 0,
    },
  };

  /* 預設聚焦視角 */
  const VIEW_PRESETS = {
    global: { scale: 1, cx: 550, cy: 270 },
    europe: { scale: 4.2, cx: 175, cy: 122 },
    asia: { scale: 2.75, cx: 482, cy: 188 },
    americas: { scale: 2.15, cx: 855, cy: 162 },
  };

  /* 狀態標籤中文對照 */
  const STATUS_META = {
    confirmed: { label: "已確認事實", className: "status-confirmed" },
    inferred: { label: "合理推論", className: "status-draft" },
    draft: { label: "第一版研究初稿", className: "status-draft" },
    pending: { label: "待查證", className: "status-pending" },
  };

  /* 取得 DOM 元素 */
  const els = {
    mapViewport: document.getElementById("map-viewport"),
    svg: document.getElementById("world-map-svg"),
    mapDefs: document.getElementById("map-defs"),
    viewportGroup: document.getElementById("map-viewport-group"),
    layerOcean: document.getElementById("layer-ocean"),
    layerGraticule: document.getElementById("layer-graticule"),
    layerBgLand: document.getElementById("layer-background-land"),
    layerFocus: document.getElementById("layer-focus-countries"),
    layerRelations: document.getElementById("layer-relations"),
    layerMarkers: document.getElementById("layer-markers"),
    tooltip: document.getElementById("map-tooltip"),
    zoomReadout: document.getElementById("zoom-readout"),
    countryQuickList: document.getElementById("country-quick-list"),
    relationQuickList: document.getElementById("relation-quick-list"),
    legendList: document.getElementById("map-legend-list"),
    legendToggleBtn: document.getElementById("legend-toggle-btn"),
    legendPopover: document.getElementById("legend-popover"),
    legendCloseBtn: document.getElementById("legend-close-btn"),
    drawerTrigger: document.getElementById("drawer-edge-trigger"),
    mobileTrigger: document.getElementById("mobile-sheet-trigger"),
    sheetGrabber: document.getElementById("sheet-grabber"),
    panel: document.getElementById("info-panel"),
    panelCloseBtn: document.getElementById("panel-close-btn"),
    panelModeTag: document.getElementById("panel-mode-tag"),
    panelOverviewBtn: document.getElementById("panel-overview-btn"),
    panelHeading: document.getElementById("panel-heading"),
    panelSubtitle: document.getElementById("panel-subtitle"),
    panelBody: document.getElementById("panel-body"),
    supplyChainGrid: document.getElementById("supply-chain-grid"),
    zoomInBtn: document.getElementById("zoom-in-btn"),
    zoomOutBtn: document.getElementById("zoom-out-btn"),
    zoomResetBtn: document.getElementById("zoom-reset-btn"),
  };

  /* 工具函式 */
  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [key, value] of Object.entries(attrs)) {
      el.setAttribute(key, String(value));
    }
    return el;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderStatusBadge(statusKey) {
    const meta = STATUS_META[statusKey] || STATUS_META.pending;
    return `<span class="status-pill ${meta.className}">${escapeHtml(meta.label)}</span>`;
  }

  function formatScannableText(text) {
    const safe = escapeHtml(text);
    const bracketMatch = safe.match(/^(【[^】]+】)(.*)$/);
    if (bracketMatch) {
      return `<strong>${bracketMatch[1]}</strong>${bracketMatch[2]}`;
    }
    const colonIdx = safe.indexOf("：");
    if (colonIdx > 0 && colonIdx <= 26) {
      return `<strong>${safe.slice(0, colonIdx + 1)}</strong>${safe.slice(colonIdx + 1)}`;
    }
    return safe;
  }

  function createMarkerShape(shape, size = 7.5) {
    switch (shape) {
      case "diamond":
        return createSvgEl("polygon", {
          class: "marker-shape",
          points: `0,${-size * 1.15} ${size * 1.15},0 0,${size * 1.15} ${-size * 1.15},0`,
        });
      case "triangle":
        return createSvgEl("polygon", {
          class: "marker-shape",
          points: `0,${-size * 1.2} ${size * 1.15},${size * 0.95} ${-size * 1.15},${size * 0.95}`,
        });
      case "square":
        return createSvgEl("rect", {
          class: "marker-shape",
          x: -size * 0.92,
          y: -size * 0.92,
          width: size * 1.84,
          height: size * 1.84,
          rx: 2,
        });
      case "hexagon": {
        const pts = [];
        for (let i = 0; i < 6; i++) {
          const angle = (Math.PI / 3) * i - Math.PI / 6;
          pts.push(`${(Math.cos(angle) * size * 1.12).toFixed(1)},${(Math.sin(angle) * size * 1.12).toFixed(1)}`);
        }
        return createSvgEl("polygon", {
          class: "marker-shape",
          points: pts.join(" "),
        });
      }
      case "star": {
        const pts = [];
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? size * 1.32 : size * 0.62;
          const angle = (Math.PI / 5) * i - Math.PI / 2;
          pts.push(`${(Math.cos(angle) * r).toFixed(1)},${(Math.sin(angle) * r).toFixed(1)}`);
        }
        return createSvgEl("polygon", {
          class: "marker-shape",
          points: pts.join(" "),
        });
      }
      case "circle":
      default:
        return createSvgEl("circle", {
          class: "marker-shape",
          cx: 0,
          cy: 0,
          r: size,
        });
    }
  }

  /* ========================================================================
     一、滑出式右側側欄與圖例氣泡控制
     ======================================================================== */
  function openDrawer() {
    state.isDrawerOpen = true;
    els.panel.classList.add("is-open");
    els.panel.removeAttribute("inert");
    els.drawerTrigger.classList.add("is-hidden");
    els.drawerTrigger.setAttribute("aria-expanded", "true");
    if (els.mobileTrigger) {
      els.mobileTrigger.classList.add("is-hidden");
      els.mobileTrigger.setAttribute("aria-expanded", "true");
    }
  }

  function closeDrawer() {
    state.isDrawerOpen = false;
    els.panel.classList.remove("is-open");
    els.panel.setAttribute("inert", "");
    els.drawerTrigger.classList.remove("is-hidden");
    els.drawerTrigger.setAttribute("aria-expanded", "false");
    if (els.mobileTrigger) {
      els.mobileTrigger.classList.remove("is-hidden");
      els.mobileTrigger.setAttribute("aria-expanded", "false");
    }
  }

  function openLegendPopover() {
    els.legendPopover.hidden = false;
    els.legendToggleBtn.setAttribute("aria-expanded", "true");
  }

  function closeLegendPopover() {
    els.legendPopover.hidden = true;
    els.legendToggleBtn.setAttribute("aria-expanded", "false");
  }

  function toggleLegendPopover() {
    if (els.legendPopover.hidden) openLegendPopover();
    else closeLegendPopover();
  }

  /* ========================================================================
     二、繪製 SVG 世界地圖、六國標記與四條跨國供應鏈連線
     ======================================================================== */
  function renderMap() {
    els.layerOcean.appendChild(
      createSvgEl("path", {
        d: MAP_DATA.globeOutline,
        class: "map-globe-outline",
      })
    );

    els.layerGraticule.appendChild(
      createSvgEl("path", {
        d: MAP_DATA.graticule,
        class: "map-graticule",
      })
    );

    els.layerBgLand.appendChild(
      createSvgEl("path", {
        d: MAP_DATA.backgroundLand,
        class: "map-land-bg",
      })
    );

    // 六個研究國家輪廓
    for (const [countryId, pathData] of Object.entries(MAP_DATA.focusCountries)) {
      const country = APP_DATA.countries[countryId];
      if (!country || !pathData) continue;
      const role = APP_DATA.roleCategories[country.roleKey];

      const pathEl = createSvgEl("path", {
        d: pathData,
        class: "map-focus-country",
        "data-country-id": countryId,
        style: `--country-color: ${role.color}`,
      });

      pathEl.addEventListener("click", (e) => {
        if (didDragRecently) return;
        e.stopPropagation();
        selectCountry(countryId, { scrollMobile: true });
      });

      pathEl.addEventListener("pointerenter", (e) => showTooltip(e, country.name, country.tagline));
      pathEl.addEventListener("pointermove", moveTooltip);
      pathEl.addEventListener("pointerleave", hideTooltip);

      els.layerFocus.appendChild(pathEl);
    }

    // 四條跨國供應鏈弧線
    for (const rel of APP_DATA.relations) {
      const fromPt = MAP_DATA.markers[rel.from];
      const toPt = MAP_DATA.markers[rel.to];
      if (!fromPt || !toPt) continue;

      const endMarkerId = `arrow-end-${rel.id}`;
      const endMarker = createSvgEl("marker", {
        id: endMarkerId,
        viewBox: "0 0 10 10",
        refX: "8.2",
        refY: "5",
        markerWidth: "6",
        markerHeight: "6",
        orient: "auto",
      });
      endMarker.appendChild(createSvgEl("path", { d: "M 1 1.5 L 8.5 5 L 1 8.5 z", fill: rel.color }));
      els.mapDefs.appendChild(endMarker);

      let startMarkerId = null;
      if (rel.direction === "two-way") {
        startMarkerId = `arrow-start-${rel.id}`;
        const startMarker = createSvgEl("marker", {
          id: startMarkerId,
          viewBox: "0 0 10 10",
          refX: "1.8",
          refY: "5",
          markerWidth: "6",
          markerHeight: "6",
          orient: "auto",
        });
        startMarker.appendChild(createSvgEl("path", { d: "M 9 1.5 L 1.5 5 L 9 8.5 z", fill: rel.color }));
        els.mapDefs.appendChild(startMarker);
      }

      const midX = (fromPt.x + toPt.x) / 2 + (rel.arcOffset?.dx || 0);
      const midY = (fromPt.y + toPt.y) / 2 + (rel.arcOffset?.dy || 0);
      const arcD = `M ${fromPt.x} ${fromPt.y} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${toPt.x} ${toPt.y}`;

      const group = createSvgEl("g", {
        class: "relation-group",
        "data-relation-id": rel.id,
        tabindex: "0",
        role: "button",
        "aria-label": `供應鏈關係：${rel.name}，${rel.relationType}`,
        style: `--rel-color: ${rel.color}`,
      });

      const hitPath = createSvgEl("path", { d: arcD, class: "relation-hit-area" });
      const arcAttrs = {
        d: arcD,
        class: rel.direction === "two-way" ? "relation-arc is-two-way" : "relation-arc",
        "marker-end": `url(#${endMarkerId})`,
      };
      if (startMarkerId) arcAttrs["marker-start"] = `url(#${startMarkerId})`;
      const arcPath = createSvgEl("path", arcAttrs);

      group.appendChild(hitPath);
      group.appendChild(arcPath);

      group.addEventListener("click", (e) => {
        if (didDragRecently) return;
        e.stopPropagation();
        selectRelation(rel.id, { scrollMobile: true });
      });
      group.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectRelation(rel.id, { scrollMobile: true });
        }
      });

      group.addEventListener("pointerenter", (e) => showTooltip(e, rel.name, `${rel.relationType}（點擊檢視）`));
      group.addEventListener("pointermove", moveTooltip);
      group.addEventListener("pointerleave", hideTooltip);

      els.layerRelations.appendChild(group);
    }

    // 六個國家標記與名稱標籤
    for (const country of Object.values(APP_DATA.countries)) {
      const pt = MAP_DATA.markers[country.id];
      const role = APP_DATA.roleCategories[country.roleKey];
      if (!pt || !role) continue;

      const markerGroup = createSvgEl("g", {
        class: "country-marker",
        "data-country-id": country.id,
        transform: `translate(${pt.x}, ${pt.y})`,
        tabindex: "0",
        role: "button",
        "aria-label": `${country.name}（${country.englishName}）：${country.tagline}`,
        style: `--marker-color: ${role.color}`,
      });

      const innerGroup = createSvgEl("g", { class: "country-marker-inner" });
      innerGroup.appendChild(createSvgEl("circle", { class: "marker-halo", cx: 0, cy: 0, r: 14 }));
      innerGroup.appendChild(createMarkerShape(role.shape, 7.2));

      const lx = country.labelOffset?.dx || 0;
      const ly = country.labelOffset?.dy || -20;
      const labelWidth = Math.max(40, country.name.length * 14 + 14);

      innerGroup.appendChild(
        createSvgEl("rect", {
          class: "marker-label-bg",
          x: lx - labelWidth / 2,
          y: ly - 10,
          width: labelWidth,
          height: 20,
          rx: 10,
        })
      );

      const labelText = createSvgEl("text", { class: "marker-label-text", x: lx, y: ly });
      labelText.textContent = country.name;
      innerGroup.appendChild(labelText);

      markerGroup.appendChild(innerGroup);

      markerGroup.addEventListener("click", (e) => {
        if (didDragRecently) return;
        e.stopPropagation();
        selectCountry(country.id, { scrollMobile: true });
      });

      markerGroup.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectCountry(country.id, { scrollMobile: true });
        }
      });

      markerGroup.addEventListener("pointerenter", (e) => showTooltip(e, `${country.name}（${country.englishName}）`, country.tagline));
      markerGroup.addEventListener("pointermove", moveTooltip);
      markerGroup.addEventListener("pointerleave", hideTooltip);

      els.layerMarkers.appendChild(markerGroup);
    }
  }

  /* ========================================================================
     三、快捷列、圖例氣泡與下方產業鏈分頁
     ======================================================================== */
  function renderQuickControls() {
    const countryOrder = ["us", "nl", "de", "jp", "kr", "tw"];
    countryOrder.forEach((id) => {
      const country = APP_DATA.countries[id];
      const role = APP_DATA.roleCategories[country.roleKey];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "country-chip";
      btn.dataset.countryId = id;
      btn.style.setProperty("--chip-color", role.color);
      btn.innerHTML = `<span class="country-chip-dot" aria-hidden="true"></span><span>${escapeHtml(country.name)}</span>`;
      btn.addEventListener("click", () => selectCountry(id, { scrollMobile: true }));
      els.countryQuickList.appendChild(btn);
    });

    APP_DATA.relations.forEach((rel) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "relation-card-btn";
      btn.dataset.relationId = rel.id;
      btn.style.setProperty("--rel-color", rel.color);
      btn.innerHTML = `
        <span class="relation-card-title">${escapeHtml(rel.name)}</span>
        <span class="relation-card-type">${escapeHtml(rel.relationType)}</span>
      `;
      btn.addEventListener("click", () => {
        closeLegendPopover();
        selectRelation(rel.id, { scrollMobile: true });
      });
      els.relationQuickList.appendChild(btn);
    });

    Object.values(APP_DATA.roleCategories).forEach((cat) => {
      const item = document.createElement("span");
      item.className = "legend-item";

      const iconSvg = createSvgEl("svg", {
        width: 15,
        height: 15,
        viewBox: "-10 -10 20 20",
        "aria-hidden": "true",
      });
      const shape = createMarkerShape(cat.shape, 6.8);
      shape.style.fill = cat.color;
      shape.style.stroke = "#ffffff";
      shape.style.strokeWidth = "1.2";
      iconSvg.appendChild(shape);

      const text = document.createElement("span");
      text.textContent = cat.label;

      item.appendChild(iconSvg);
      item.appendChild(text);
      els.legendList.appendChild(item);
    });

    const lineLegend = document.createElement("span");
    lineLegend.className = "legend-item";
    lineLegend.innerHTML = `
      <svg width="24" height="12" viewBox="0 0 24 12" aria-hidden="true">
        <line x1="2" y1="6" x2="22" y2="6" stroke="#4a5d73" stroke-width="2" stroke-dasharray="5 3"></line>
      </svg>
      <span>虛線雙箭頭：雙向協作與供應</span>
    `;
    els.legendList.appendChild(lineLegend);
  }

  function renderSupplyChainSection() {
    els.supplyChainGrid.innerHTML = "";
    APP_DATA.supplyChainTiers.forEach((tier, idx) => {
      const card = document.createElement("article");
      card.className = "chain-card";
      card.style.setProperty("--tier-color", tier.accentColor);

      const itemsHtml = tier.items
        .map(
          (item) => `
          <li>
            <strong>${escapeHtml(item.name)}</strong>
            <p>${escapeHtml(item.desc)}</p>
          </li>`
        )
        .join("");

      const countryButtonsHtml = tier.relatedCountries
        .map((cid) => {
          const c = APP_DATA.countries[cid];
          return `<button type="button" class="inline-jump-chip" data-jump-country="${cid}">${escapeHtml(c.name)}</button>`;
        })
        .join("");

      card.innerHTML = `
        <div class="chain-card-header">
          <h3 class="chain-stage-title">${idx + 1}. ${escapeHtml(tier.stage)}</h3>
          <span class="chain-stage-en">${escapeHtml(tier.english)}</span>
        </div>
        <p class="chain-stage-subtitle">${escapeHtml(tier.subtitle)}</p>
        <ul class="chain-item-list">${itemsHtml}</ul>
        <div class="chain-country-footer">
          <span>代表參與地區：</span>
          ${countryButtonsHtml}
        </div>
      `;

      els.supplyChainGrid.appendChild(card);
    });

    els.supplyChainGrid.querySelectorAll("[data-jump-country]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cid = btn.dataset.jumpCountry;
        switchMainView("map");
        selectCountry(cid, { scrollMobile: true });
      });
    });
  }

  function switchMainView(viewName) {
    state.activeView = viewName;
    document.querySelectorAll(".nav-tab[data-view]").forEach((btn) => {
      const active = btn.dataset.view === viewName;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    const viewMap = {
      map: document.getElementById("view-map"),
      chain: document.getElementById("view-chain"),
      sources: document.getElementById("view-sources"),
    };
    for (const [key, section] of Object.entries(viewMap)) {
      if (section) section.hidden = key !== viewName;
    }

    if (viewName !== "map") {
      closeLegendPopover();
    }
  }

  function setupTopNavTabs() {
    const navTabs = Array.from(document.querySelectorAll(".nav-tab[data-view]"));
    navTabs.forEach((btn, idx) => {
      btn.addEventListener("click", () => switchMainView(btn.dataset.view));
      btn.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") {
          const next = navTabs[(idx + 1) % navTabs.length];
          next.focus();
          switchMainView(next.dataset.view);
        } else if (e.key === "ArrowLeft") {
          const prev = navTabs[(idx - 1 + navTabs.length) % navTabs.length];
          prev.focus();
          switchMainView(prev.dataset.view);
        }
      });
    });
  }

  /* ========================================================================
     四、側欄渲染（探索總覽 / 三分頁籤國家面板 / 跨國關係面板）
     ======================================================================== */
  function renderOverviewPanel() {
    state.selectedType = "overview";
    state.selectedId = null;

    els.panelModeTag.textContent = "探索導覽";
    els.panelOverviewBtn.hidden = true;
    els.panelHeading.textContent = "從世界地圖看見晶片分工";
    els.panelSubtitle.textContent = "點選地圖上的國家或連線，快速看懂各國分工與跨國依賴。";

    els.panelBody.innerHTML = `
      <div class="key-takeaway-box">
        <span class="key-takeaway-label">核心概念</span>
        <p class="key-takeaway-text">沒有單一國家能獨立包辦所有晶片製造環節；全球半導體高度仰賴跨國專業分工。</p>
      </div>

      <section class="panel-section">
        <h3>點擊地圖可以看什麼？</h3>
        <ul class="overview-goals">
          <li><strong>1. 各國優勢：</strong>看懂每個國家憑什麼站在全球半導體供應鏈的關鍵位置。</li>
          <li><strong>2. 代表企業：</strong>認識該國最核心的半導體企業與它們各自負責的工作。</li>
          <li><strong>3. 全球合作：</strong>點擊地圖上的 <strong>4 條彩色連線</strong>，直接看跨國企業之間誰需要誰。</li>
        </ul>
      </section>

      <section class="panel-section">
        <h3>直接點一個例子來講解</h3>
        <button type="button" class="inline-relation-btn" id="quick-start-demo" style="--rel-color: #0284c7">
          <div>
            <strong>美國 NVIDIA → 臺灣 TSMC</strong>
            <span>看懂「晶片設計」與「晶圓代工」的跨海合作</span>
          </div>
          <span aria-hidden="true">前往 →</span>
        </button>
      </section>
    `;

    const demoBtn = document.getElementById("quick-start-demo");
    if (demoBtn) {
      demoBtn.addEventListener("click", () => selectRelation("us-tw-foundry", { scrollMobile: false }));
    }

    updateMapHighlights();
  }

  /* 國家資訊面板：採用 3 分頁籤（產業定位 / 代表企業 / 合作與來源），大幅降低單頁文字密度 */
  function renderCountryPanel(countryId) {
    const country = APP_DATA.countries[countryId];
    if (!country) return;

    els.panelModeTag.textContent = `國家檔案・${country.englishName}`;
    els.panelOverviewBtn.hidden = false;
    els.panelHeading.textContent = country.name;
    els.panelSubtitle.textContent = country.tagline;

    const stageTags = country.chainStages
      .map((s) => `<span class="info-tag">${escapeHtml(s)}</span>`)
      .join("");

    const posHighlights = country.positioning.highlights
      .map((item) => `<li>${formatScannableText(item)}</li>`)
      .join("");

    const companiesHtml = country.companies
      .map(
        (comp) => `
        <article class="company-card">
          <div class="company-card-top">
            <span class="company-name">${escapeHtml(comp.name)}</span>
            <span class="company-country">${escapeHtml(comp.country)}</span>
          </div>
          <span class="company-role-pill">${escapeHtml(comp.chainRole)}</span>
          <p class="company-business-summary">${escapeHtml(comp.business)}</p>
        </article>`
      )
      .join("");

    const relatedRels = country.cooperationSummary.relationIds
      .map((rid) => APP_DATA.relations.find((r) => r.id === rid))
      .filter(Boolean);

    const relatedRelsHtml = relatedRels.length
      ? `<div class="inline-relation-list">
          ${relatedRels
            .map(
              (rel) => `
              <button
                type="button"
                class="inline-relation-btn"
                data-open-relation="${rel.id}"
                style="--rel-color: ${rel.color}"
              >
                <div>
                  <strong>${escapeHtml(rel.name)}</strong>
                  <span>${escapeHtml(rel.relationType)}</span>
                </div>
                <span aria-hidden="true">查看 →</span>
              </button>`
            )
            .join("")}
        </div>`
      : `<div class="callout-box">第一版地圖暫未繪製未經具體公開合約佐證的跨國連線，不自行補畫未核實關係。</div>`;

    const advantagesHtml = country.advantages.points
      .map((pt) => `<li>${formatScannableText(pt)}</li>`)
      .join("");

    const sourcesHtml = country.sources
      .map(
        (src) => `
        <li class="source-item">
          <a href="${escapeHtml(src.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(src.name)}</a>
          <div class="source-meta">
            <span>資料年份：${escapeHtml(src.year)}</span>
            ${renderStatusBadge(src.status)}
          </div>
        </li>`
      )
      .join("");

    const tab = state.activeCountryTab;

    els.panelBody.innerHTML = `
      <!-- 一句話重點卡 -->
      <div class="key-takeaway-box">
        <span class="key-takeaway-label">一句話看懂${escapeHtml(country.name)}定位</span>
        <p class="key-takeaway-text">${escapeHtml(country.keySummary || country.tagline)}</p>
      </div>

      <!-- 3 個分頁切換按鈕（完全對齊報告重點：各國優勢 / 代表企業 / 全球合作） -->
      <div class="panel-tabs" role="tablist" aria-label="${escapeHtml(country.name)}資訊分頁">
        <button
          type="button"
          class="panel-tab-btn ${tab === "positioning" ? "is-active" : ""}"
          role="tab"
          data-ctab="positioning"
          aria-selected="${tab === "positioning" ? "true" : "false"}"
        >各國優勢</button>
        <button
          type="button"
          class="panel-tab-btn ${tab === "companies" ? "is-active" : ""}"
          role="tab"
          data-ctab="companies"
          aria-selected="${tab === "companies" ? "true" : "false"}"
        >代表企業 (${country.companies.length})</button>
        <button
          type="button"
          class="panel-tab-btn ${tab === "cooperation" ? "is-active" : ""}"
          role="tab"
          data-ctab="cooperation"
          aria-selected="${tab === "cooperation" ? "true" : "false"}"
        >全球合作</button>
      </div>

      <!-- 分頁 1：各國優勢 -->
      <div class="panel-tabpanel" role="tabpanel" data-cpanel="positioning" ${tab !== "positioning" ? "hidden" : ""}>
        <section class="panel-section">
          <div class="panel-section-head">
            <h3>產業鏈位置</h3>
            ${renderStatusBadge(country.positioning.status)}
          </div>
          <div class="tag-row">${stageTags}</div>
          <ul class="panel-list">${posHighlights}</ul>
        </section>

        <section class="panel-section">
          <div class="panel-section-head">
            <h3>為什麼這個國家重要？</h3>
            ${renderStatusBadge(country.advantages.status)}
          </div>
          <ul class="panel-list">${advantagesHtml}</ul>
        </section>
      </div>

      <!-- 分頁 2：代表企業 -->
      <div class="panel-tabpanel" role="tabpanel" data-cpanel="companies" ${tab !== "companies" ? "hidden" : ""}>
        <section class="panel-section">
          <div class="panel-section-head">
            <h3>代表企業（${country.companies.length} 家）</h3>
            ${renderStatusBadge("confirmed")}
          </div>
          <div class="company-list">${companiesHtml}</div>
        </section>
      </div>

      <!-- 分頁 3：全球合作（資料來源收合於底部，報告時畫面更乾淨） -->
      <div class="panel-tabpanel" role="tabpanel" data-cpanel="cooperation" ${tab !== "cooperation" ? "hidden" : ""}>
        <section class="panel-section">
          <div class="panel-section-head">
            <h3>全球合作關係</h3>
            ${renderStatusBadge(country.cooperationSummary.status)}
          </div>
          <p class="panel-text">${escapeHtml(country.cooperationSummary.text)}</p>
          ${relatedRelsHtml}
        </section>

        <details class="panel-details">
          <summary>參考資料來源（共 ${country.sources.length} 筆）</summary>
          <ul class="source-list">${sourcesHtml}</ul>
        </details>
      </div>
    `;

    // 綁定分頁切換與鍵盤左右鍵切換
    const cTabBtns = Array.from(els.panelBody.querySelectorAll("[data-ctab]"));
    const cTabPanels = Array.from(els.panelBody.querySelectorAll("[data-cpanel]"));

    const activateCountryTab = (nextTab) => {
      state.activeCountryTab = nextTab;
      cTabBtns.forEach((b) => {
        const active = b.dataset.ctab === nextTab;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });
      cTabPanels.forEach((p) => {
        p.hidden = p.dataset.cpanel !== nextTab;
      });
      els.panelBody.scrollTop = 0;
    };

    cTabBtns.forEach((btn, idx) => {
      btn.addEventListener("click", () => activateCountryTab(btn.dataset.ctab));
      btn.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") {
          const next = cTabBtns[(idx + 1) % cTabBtns.length];
          next.focus();
          activateCountryTab(next.dataset.ctab);
        } else if (e.key === "ArrowLeft") {
          const prev = cTabBtns[(idx - 1 + cTabBtns.length) % cTabBtns.length];
          prev.focus();
          activateCountryTab(prev.dataset.ctab);
        }
      });
    });

    els.panelBody.querySelectorAll("[data-open-relation]").forEach((btn) => {
      btn.addEventListener("click", () => selectRelation(btn.dataset.openRelation, { scrollMobile: false }));
    });

    els.panelBody.scrollTop = 0;
  }

  /* 跨國供應鏈關係資訊面板 */
  function renderRelationPanel(relationId) {
    const rel = APP_DATA.relations.find((r) => r.id === relationId);
    if (!rel) return;

    const fromCountry = APP_DATA.countries[rel.from];
    const toCountry = APP_DATA.countries[rel.to];

    els.panelModeTag.textContent = `跨國供應鏈・${rel.relationType}`;
    els.panelOverviewBtn.hidden = false;
    els.panelHeading.textContent = rel.name;
    els.panelSubtitle.textContent = `關係類型：${rel.relationType}`;

    const companiesTags = rel.companiesInvolved
      .map((c) => `<span class="info-tag">${escapeHtml(c)}</span>`)
      .join("");

    const sourcesHtml = rel.sources
      .map(
        (src) => `
        <li class="source-item">
          <a href="${escapeHtml(src.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(src.name)}</a>
          <div class="source-meta">
            <span>資料年份：${escapeHtml(src.year)}</span>
            ${renderStatusBadge(src.status)}
          </div>
        </li>`
      )
      .join("");

    els.panelBody.innerHTML = `
      <div class="key-takeaway-box">
        <span class="key-takeaway-label">一句話看懂這條連線</span>
        <p class="key-takeaway-text">${escapeHtml(rel.keySummary || rel.relationType)}</p>
      </div>

      <section class="panel-section">
        <div class="panel-section-head">
          <h3>涉及國家與企業</h3>
          ${renderStatusBadge(rel.status)}
        </div>
        <div class="tag-row">
          <button type="button" class="inline-jump-chip" data-open-country="${fromCountry.id}">
            檢視：${escapeHtml(fromCountry.name)}
          </button>
          <button type="button" class="inline-jump-chip" data-open-country="${toCountry.id}">
            檢視：${escapeHtml(toCountry.name)}
          </button>
        </div>
        <div class="tag-row" aria-label="涉及企業">${companiesTags}</div>
      </section>

      <section class="panel-section">
        <h3>為什麼會出現在同一條供應鏈上？</h3>
        <p class="panel-text">${escapeHtml(rel.importance)}</p>
      </section>

      <details class="panel-details">
        <summary>展開合作細節與官方來源（${rel.sources.length} 筆）</summary>
        <p class="panel-text" style="margin-bottom: 0.55rem;">${escapeHtml(rel.description)}</p>
        <ul class="source-list">${sourcesHtml}</ul>
        <p class="panel-text" style="margin-top: 0.45rem;"><strong>提醒：</strong>${escapeHtml(APP_DATA.projectMeta.lineDisclaimer)}</p>
      </details>
    `;

    els.panelBody.querySelectorAll("[data-open-country]").forEach((btn) => {
      btn.addEventListener("click", () => selectCountry(btn.dataset.openCountry, { scrollMobile: false }));
    });

    els.panelBody.scrollTop = 0;
  }

  /* ========================================================================
     五、選取控制與視覺高亮同步
     ======================================================================== */
  function selectCountry(countryId, options = {}) {
    state.selectedType = "country";
    state.selectedId = countryId;
    renderCountryPanel(countryId);
    updateMapHighlights();
    openDrawer();

    if (options.scrollMobile && window.matchMedia("(max-width: 960px)").matches) {
      els.panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  function selectRelation(relationId, options = {}) {
    state.selectedType = "relation";
    state.selectedId = relationId;
    renderRelationPanel(relationId);
    updateMapHighlights();
    openDrawer();

    if (options.scrollMobile && window.matchMedia("(max-width: 960px)").matches) {
      els.panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  function updateMapHighlights() {
    const focusEls = els.layerFocus.querySelectorAll(".map-focus-country");
    const markerEls = els.layerMarkers.querySelectorAll(".country-marker");
    const relEls = els.layerRelations.querySelectorAll(".relation-group");
    const chipEls = els.countryQuickList.querySelectorAll(".country-chip");
    const relCardEls = els.relationQuickList.querySelectorAll(".relation-card-btn");

    focusEls.forEach((el) => el.classList.remove("is-selected", "is-related"));
    markerEls.forEach((el) => el.classList.remove("is-selected", "is-dimmed"));
    relEls.forEach((el) => el.classList.remove("is-selected", "is-dimmed"));
    chipEls.forEach((el) => el.classList.remove("is-selected"));
    relCardEls.forEach((el) => el.classList.remove("is-selected"));

    if (state.selectedType === "country" && state.selectedId) {
      const cid = state.selectedId;
      const connectedRelIds = new Set(
        APP_DATA.relations.filter((r) => r.from === cid || r.to === cid).map((r) => r.id)
      );
      const partnerCountryIds = new Set();
      APP_DATA.relations.forEach((r) => {
        if (r.from === cid) partnerCountryIds.add(r.to);
        if (r.to === cid) partnerCountryIds.add(r.from);
      });

      focusEls.forEach((el) => {
        const id = el.dataset.countryId;
        if (id === cid) el.classList.add("is-selected");
        else if (partnerCountryIds.has(id)) el.classList.add("is-related");
      });

      markerEls.forEach((el) => {
        const id = el.dataset.countryId;
        if (id === cid) el.classList.add("is-selected");
        else if (!partnerCountryIds.has(id)) el.classList.add("is-dimmed");
      });

      relEls.forEach((el) => {
        const rid = el.dataset.relationId;
        if (connectedRelIds.has(rid)) el.classList.add("is-selected");
        else el.classList.add("is-dimmed");
      });

      chipEls.forEach((el) => {
        if (el.dataset.countryId === cid) el.classList.add("is-selected");
      });
    } else if (state.selectedType === "relation" && state.selectedId) {
      const rel = APP_DATA.relations.find((r) => r.id === state.selectedId);
      if (!rel) return;

      const involved = new Set([rel.from, rel.to]);

      focusEls.forEach((el) => {
        if (involved.has(el.dataset.countryId)) el.classList.add("is-selected");
      });

      markerEls.forEach((el) => {
        if (involved.has(el.dataset.countryId)) el.classList.add("is-selected");
        else el.classList.add("is-dimmed");
      });

      relEls.forEach((el) => {
        if (el.dataset.relationId === rel.id) el.classList.add("is-selected");
        else el.classList.add("is-dimmed");
      });

      relCardEls.forEach((el) => {
        if (el.dataset.relationId === rel.id) el.classList.add("is-selected");
      });
    }
  }

  /* ========================================================================
     六、地圖縮放、拖曳與右側邊緣滑鼠感應展開
     ======================================================================== */
  const MIN_SCALE = 1;
  const MAX_SCALE = 5.5;
  let didDragRecently = false;

  function clampTransform(scale, tx, ty) {
    const w = MAP_DATA.viewBox.width;
    const h = MAP_DATA.viewBox.height;
    const s = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale));

    const minTx = w * (1 - s) - 80;
    const maxTx = 80;
    const minTy = h * (1 - s) - 60;
    const maxTy = 60;

    return {
      scale: s,
      tx: s === 1 ? 0 : Math.max(minTx, Math.min(maxTx, tx)),
      ty: s === 1 ? 0 : Math.max(minTy, Math.min(maxTy, ty)),
    };
  }

  function applyTransform(next) {
    state.transform = clampTransform(next.scale, next.tx, next.ty);
    const { scale, tx, ty } = state.transform;

    els.viewportGroup.setAttribute("transform", `translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) scale(${scale.toFixed(3)})`);
    els.zoomReadout.textContent = `${Math.round(scale * 100)}%`;

    const markerCounterScale = 1 / Math.pow(scale, 0.58);
    els.layerMarkers.querySelectorAll(".country-marker-inner").forEach((inner) => {
      inner.setAttribute("transform", `scale(${markerCounterScale.toFixed(3)})`);
    });
  }

  function clearPresetActiveState() {
    state.activePreset = null;
    document.querySelectorAll("[data-preset]").forEach((btn) => btn.classList.remove("is-active"));
  }

  function focusPreset(presetName) {
    const preset = VIEW_PRESETS[presetName];
    if (!preset) return;
    state.activePreset = presetName;

    const w = MAP_DATA.viewBox.width;
    const h = MAP_DATA.viewBox.height;
    const tx = w / 2 - preset.cx * preset.scale;
    const ty = h / 2 - preset.cy * preset.scale;
    applyTransform({ scale: preset.scale, tx, ty });

    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.preset === presetName);
    });
  }

  function zoomAroundPoint(factor, svgX, svgY) {
    const prev = state.transform;
    const nextScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, prev.scale * factor));
    const ratio = nextScale / prev.scale;
    const nextTx = svgX - (svgX - prev.tx) * ratio;
    const nextTy = svgY - (svgY - prev.ty) * ratio;

    clearPresetActiveState();
    applyTransform({ scale: nextScale, tx: nextTx, ty: nextTy });
  }

  function clientToSvgCoords(clientX, clientY) {
    const rect = els.svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * MAP_DATA.viewBox.width;
    const y = ((clientY - rect.top) / rect.height) * MAP_DATA.viewBox.height;
    return { x, y };
  }

  function setupInteractions() {
    // 視角預設與縮放按鈕
    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => focusPreset(btn.dataset.preset));
    });

    els.zoomInBtn.addEventListener("click", () => {
      zoomAroundPoint(1.35, MAP_DATA.viewBox.width / 2, MAP_DATA.viewBox.height / 2);
    });
    els.zoomOutBtn.addEventListener("click", () => {
      zoomAroundPoint(1 / 1.35, MAP_DATA.viewBox.width / 2, MAP_DATA.viewBox.height / 2);
    });
    els.zoomResetBtn.addEventListener("click", () => focusPreset("global"));

    // 圖例與連線氣泡（若目前不在地圖頁，先切回地圖頁再打開氣泡）
    els.legendToggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (state.activeView !== "map") {
        switchMainView("map");
        openLegendPopover();
      } else {
        toggleLegendPopover();
      }
    });
    els.legendCloseBtn.addEventListener("click", closeLegendPopover);

    // 側欄開關（點擊或滑鼠移至右側邊緣把手）
    els.drawerTrigger.addEventListener("click", (e) => {
      e.stopPropagation();
      openDrawer();
    });
    els.drawerTrigger.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") openDrawer();
    });
    if (els.mobileTrigger) {
      els.mobileTrigger.addEventListener("click", (e) => {
        e.stopPropagation();
        openDrawer();
      });
    }
    if (els.sheetGrabber) {
      els.sheetGrabber.addEventListener("click", (e) => {
        e.stopPropagation();
        closeDrawer();
      });
    }
    els.panelCloseBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeDrawer();
    });
    els.panelOverviewBtn.addEventListener("click", renderOverviewPanel);

    // 鍵盤 Esc 關閉氣泡或側欄
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!els.legendPopover.hidden) closeLegendPopover();
        else if (state.isDrawerOpen) closeDrawer();
      }
    });

    // 點擊地圖外部時關閉圖例氣泡
    document.addEventListener("click", (e) => {
      if (!els.legendPopover.hidden && !els.legendPopover.contains(e.target) && e.target !== els.legendToggleBtn) {
        closeLegendPopover();
      }
    });

    // 隔離說明側欄與圖例氣泡的滾輪與觸控事件，避免捲動說明時誤觸地圖縮放或拖曳
    [els.panel, els.legendPopover].forEach((overlayEl) => {
      overlayEl.addEventListener("wheel", (e) => e.stopPropagation(), { passive: true });
      overlayEl.addEventListener("touchstart", (e) => e.stopPropagation(), { passive: true });
      overlayEl.addEventListener("touchmove", (e) => e.stopPropagation(), { passive: true });
    });

    // 滾輪縮放（僅在游標位於地圖區域時啟用，位於說明側欄或圖例氣泡時停用）
    els.mapViewport.addEventListener(
      "wheel",
      (e) => {
        if (els.panel.contains(e.target) || els.legendPopover.contains(e.target)) return;
        e.preventDefault();
        const pt = clientToSvgCoords(e.clientX, e.clientY);
        const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
        zoomAroundPoint(factor, pt.x, pt.y);
      },
      { passive: false }
    );

    // 拖曳與雙指縮放
    const activePointers = new Map();
    let dragStart = null;
    let pinchStart = null;

    els.mapViewport.addEventListener("pointerdown", (e) => {
      // 如果點在側欄、圖例氣泡、邊緣把手或手機底部膠囊上，不觸發地圖拖曳或縮放
      if (
        els.panel.contains(e.target) ||
        els.legendPopover.contains(e.target) ||
        els.drawerTrigger.contains(e.target) ||
        (els.mobileTrigger && els.mobileTrigger.contains(e.target)) ||
        e.target.closest(".map-overlay-top-left, .map-overlay-top-right")
      ) {
        return;
      }
      if (e.pointerType === "mouse" && e.button !== 0) return;

      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      didDragRecently = false;

      if (activePointers.size === 1) {
        dragStart = {
          clientX: e.clientX,
          clientY: e.clientY,
          tx: state.transform.tx,
          ty: state.transform.ty,
        };
      } else if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const midClient = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
        pinchStart = {
          dist,
          midSvg: clientToSvgCoords(midClient.x, midClient.y),
          transform: { ...state.transform },
        };
        dragStart = null;
      }
    });

    els.mapViewport.addEventListener("pointermove", (e) => {
      // 若為滑鼠且尚未拖曳、側欄尚未開啟，移至地圖最右側邊緣（22px 內）時自動滑出側欄
      if (
        e.pointerType === "mouse" &&
        !dragStart &&
        !state.isDrawerOpen &&
        window.matchMedia("(min-width: 961px)").matches
      ) {
        const rect = els.mapViewport.getBoundingClientRect();
        if (rect.right - e.clientX <= 22 && e.clientY >= rect.top && e.clientY <= rect.bottom) {
          openDrawer();
        }
      }

      if (!activePointers.has(e.pointerId)) return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointers.size === 2 && pinchStart) {
        const pts = Array.from(activePointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (pinchStart.dist > 0) {
          const factor = dist / pinchStart.dist;
          const nextScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, pinchStart.transform.scale * factor));
          const ratio = nextScale / pinchStart.transform.scale;
          const { x, y } = pinchStart.midSvg;
          clearPresetActiveState();
          applyTransform({
            scale: nextScale,
            tx: x - (x - pinchStart.transform.tx) * ratio,
            ty: y - (y - pinchStart.transform.ty) * ratio,
          });
          didDragRecently = true;
        }
        return;
      }

      if (activePointers.size === 1 && dragStart) {
        const dxClient = e.clientX - dragStart.clientX;
        const dyClient = e.clientY - dragStart.clientY;

        if (Math.hypot(dxClient, dyClient) > 6) {
          didDragRecently = true;
          els.mapViewport.classList.add("is-dragging");
          hideTooltip();

          const rect = els.svg.getBoundingClientRect();
          const dxSvg = (dxClient / rect.width) * MAP_DATA.viewBox.width;
          const dySvg = (dyClient / rect.height) * MAP_DATA.viewBox.height;

          clearPresetActiveState();
          applyTransform({
            scale: state.transform.scale,
            tx: dragStart.tx + dxSvg,
            ty: dragStart.ty + dySvg,
          });
        }
      }
    });

    const endPointer = (e) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) pinchStart = null;
      if (activePointers.size === 0) {
        dragStart = null;
        els.mapViewport.classList.remove("is-dragging");
        if (didDragRecently) {
          setTimeout(() => {
            didDragRecently = false;
          }, 80);
        }
      }
    };

    els.mapViewport.addEventListener("pointerup", endPointer);
    els.mapViewport.addEventListener("pointercancel", endPointer);
    els.mapViewport.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "mouse") endPointer(e);
    });

    // 點擊地圖空白處可收合側欄並回到全幅地圖
    els.svg.addEventListener("click", () => {
      if (didDragRecently) return;
      renderOverviewPanel();
      closeDrawer();
    });
  }

  /* ========================================================================
     七、懸停提示框
     ======================================================================== */
  function showTooltip(event, title, detail) {
    if (event.pointerType === "touch") return;
    els.tooltip.innerHTML = `<strong>${escapeHtml(title)}</strong><span>${escapeHtml(detail)}</span>`;
    els.tooltip.hidden = false;
    moveTooltip(event);
  }

  function moveTooltip(event) {
    if (els.tooltip.hidden) return;
    const rect = els.mapViewport.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const tipWidth = els.tooltip.offsetWidth || 200;
    const tipHeight = els.tooltip.offsetHeight || 48;
    const left = x + 14 + tipWidth > rect.width ? Math.max(8, x - tipWidth - 14) : x + 14;
    const top = y + 14 + tipHeight > rect.height ? Math.max(8, y - tipHeight - 14) : y + 14;

    els.tooltip.style.left = `${left}px`;
    els.tooltip.style.top = `${top}px`;
  }

  function hideTooltip() {
    els.tooltip.hidden = true;
  }

  /* ========================================================================
     八、亮色／深色主題切換與初始化
     ======================================================================== */
  function initThemeToggle() {
    const btn = document.getElementById("theme-toggle-btn");
    if (!btn) return;

    const STORAGE_KEY = "semiconductor-map-theme";
    const applyTheme = (theme) => {
      const isDark = theme === "dark";
      document.documentElement.dataset.theme = isDark ? "dark" : "light";
      btn.setAttribute("aria-pressed", isDark ? "true" : "false");
      btn.textContent = isDark ? "☀️ 亮色" : "🌙 深色";
    };

    let savedTheme = "light";
    try {
      savedTheme = localStorage.getItem(STORAGE_KEY) === "dark" ? "dark" : "light";
    } catch (_) {
      savedTheme = "light";
    }
    applyTheme(savedTheme);

    btn.addEventListener("click", () => {
      const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      try {
        localStorage.setItem(STORAGE_KEY, nextTheme);
      } catch (_) {
        // 無痕模式或停用 localStorage 時略過儲存
      }
    });
  }

  function init() {
    const versionBadge = document.getElementById("project-version-badge");
    if (versionBadge && APP_DATA.projectMeta?.version) {
      versionBadge.textContent = APP_DATA.projectMeta.version;
    }

    initThemeToggle();
    renderMap();
    renderQuickControls();
    renderSupplyChainSection();
    setupTopNavTabs();
    setupInteractions();
    applyTransform({ scale: 1, tx: 0, ty: 0 });
    renderOverviewPanel();
    closeDrawer(); // 預設以全螢幕地圖呈現
  }

  init();
})();
