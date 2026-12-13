/* ==========================================================================
   app.js
   全球半導體產業地圖的互動控制程式（原生 JavaScript）
   --------------------------------------------------------------------------
   這支程式負責把 world-map-data.js（地圖形狀）與 data.js（研究內容）結合起來：
   1. 繪製 SVG 世界地圖、六個研究國家標記與四條跨國供應鏈弧線
   2. 處理地圖的縮放（滾輪／按鈕／雙指）與拖曳平移
   3. 處理點擊國家或連線後的畫面高亮與右側資訊面板更新
   4. 動態產生下方的半導體產業鏈（上、中、下游）互動區塊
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
     應用程式狀態（記錄目前選取的項目與地圖縮放位置）
     ------------------------------------------------------------------------ */
  const state = {
    selectedType: "overview", // "overview" | "country" | "relation"
    selectedId: null,
    activePreset: "global",
    transform: {
      scale: 1,
      tx: 0,
      ty: 0,
    },
  };

  /* 預設聚焦視角（方便一次看清相鄰國家，例如荷蘭與德國、臺灣與日韓） */
  const VIEW_PRESETS = {
    global: { scale: 1, cx: 550, cy: 270 },
    europe: { scale: 4.2, cx: 175, cy: 122 },
    asia: { scale: 2.75, cx: 482, cy: 188 },
    americas: { scale: 2.15, cx: 855, cy: 162 },
  };

  /* 狀態標籤中文對照（區分已確認事實、合理推論、待查證） */
  const STATUS_META = {
    confirmed: { label: "已確認事實", className: "status-confirmed" },
    inferred: { label: "合理推論", className: "status-draft" },
    draft: { label: "第一版研究初稿", className: "status-draft" },
    pending: { label: "待查證", className: "status-pending" },
  };

  /* 取得頁面上的主要 DOM 元素 */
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
    panel: document.getElementById("info-panel"),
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

  /* 工具函式：建立 SVG 元素 */
  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [key, value] of Object.entries(attrs)) {
      el.setAttribute(key, String(value));
    }
    return el;
  }

  /* 工具函式：防止文字內容被當成 HTML 標籤執行（安全跳脫） */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* 工具函式：產生資料驗證狀態藥丸 HTML */
  function renderStatusBadge(statusKey) {
    const meta = STATUS_META[statusKey] || STATUS_META.pending;
    return `<span class="status-pill ${meta.className}">${escapeHtml(meta.label)}</span>`;
  }

  /* 工具函式：將「關鍵字：說明」或「【標記】說明」的前半段加粗，讓重點一眼可掃描 */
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

  /* 工具函式：手機版面板底部「回到地圖」按鈕 */
  function attachBackToMapHandler(container) {
    const btn = container.querySelector("[data-back-to-map]");
    if (!btn) return;
    btn.addEventListener("click", () => {
      document.getElementById("map-section").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  /* 依不同產業角色產生六種可辨識的 SVG 幾何標記形狀 */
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
     一、繪製 SVG 世界地圖、六國標記與四條跨國供應鏈連線
     ======================================================================== */
  function renderMap() {
    // 1. 海洋輪廓與經緯線網格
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

    // 2. 其他背景陸地
    els.layerBgLand.appendChild(
      createSvgEl("path", {
        d: MAP_DATA.backgroundLand,
        class: "map-land-bg",
      })
    );

    // 3. 六個研究國家／地區的精細地理輪廓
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

      pathEl.addEventListener("pointerenter", (e) => {
        showTooltip(e, country.name, country.tagline);
      });
      pathEl.addEventListener("pointermove", moveTooltip);
      pathEl.addEventListener("pointerleave", hideTooltip);

      els.layerFocus.appendChild(pathEl);
    }

    // 4. 四條跨國供應鏈弧線（為每條線建立專屬顏色箭頭，確保各瀏覽器相容）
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

      // 計算二次貝茲曲線的控制點，讓每條弧線自然彎曲且彼此不重疊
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

      // 透明加寬感應區（讓滑鼠與手機手指更容易點到弧線）
      const hitPath = createSvgEl("path", {
        d: arcD,
        class: "relation-hit-area",
      });

      // 實際顯示的弧線與方向箭頭
      const arcAttrs = {
        d: arcD,
        class: rel.direction === "two-way" ? "relation-arc is-two-way" : "relation-arc",
        "marker-end": `url(#${endMarkerId})`,
      };
      if (startMarkerId) {
        arcAttrs["marker-start"] = `url(#${startMarkerId})`;
      }
      const arcPath = createSvgEl("path", arcAttrs);

      group.appendChild(hitPath);
      group.appendChild(arcPath);

      const activateRelation = (e) => {
        if (didDragRecently) return;
        e.stopPropagation();
        selectRelation(rel.id, { scrollMobile: true });
      };

      group.addEventListener("click", activateRelation);
      group.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectRelation(rel.id, { scrollMobile: true });
        }
      });

      group.addEventListener("pointerenter", (e) => {
        showTooltip(e, rel.name, `${rel.relationType}（點擊檢視詳情）`);
      });
      group.addEventListener("pointermove", moveTooltip);
      group.addEventListener("pointerleave", hideTooltip);

      els.layerRelations.appendChild(group);
    }

    // 5. 六個研究國家／地區的互動標記與標籤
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

      // 內部群組會隨地圖縮放適度反向縮放，讓標記在放大歐洲或東亞時依然精細不遮擋
      const innerGroup = createSvgEl("g", {
        class: "country-marker-inner",
      });

      // 外圈柔和光暈（同時增加觸控點擊範圍）
      innerGroup.appendChild(
        createSvgEl("circle", {
          class: "marker-halo",
          cx: 0,
          cy: 0,
          r: 14,
        })
      );

      // 不同形狀的國家標記
      innerGroup.appendChild(createMarkerShape(role.shape, 7.2));

      // 國家中文名稱膠囊標籤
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

      const labelText = createSvgEl("text", {
        class: "marker-label-text",
        x: lx,
        y: ly,
      });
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

      markerGroup.addEventListener("pointerenter", (e) => {
        showTooltip(e, `${country.name}（${country.englishName}）`, country.tagline);
      });
      markerGroup.addEventListener("pointermove", moveTooltip);
      markerGroup.addEventListener("pointerleave", hideTooltip);

      els.layerMarkers.appendChild(markerGroup);
    }
  }

  /* ========================================================================
     二、繪製快捷按鈕、跨國連線清單、圖例與下方產業鏈介紹
     ======================================================================== */
  function renderQuickControls() {
    // 六國快捷按鈕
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

    // 四條跨國連線快捷卡片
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
      btn.addEventListener("click", () => selectRelation(rel.id, { scrollMobile: true }));
      els.relationQuickList.appendChild(btn);
    });

    // 地圖角色標記圖例（搭配實際對應的迷你 SVG 形狀）
    Object.values(APP_DATA.roleCategories).forEach((cat) => {
      const item = document.createElement("span");
      item.className = "legend-item";

      const iconSvg = createSvgEl("svg", {
        width: 16,
        height: 16,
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

    // 補充單向／雙向線條圖例
    const lineLegend = document.createElement("span");
    lineLegend.className = "legend-item";
    lineLegend.innerHTML = `
      <svg width="26" height="12" viewBox="0 0 26 12" aria-hidden="true">
        <line x1="2" y1="6" x2="24" y2="6" stroke="#4a5d73" stroke-width="2" stroke-dasharray="5 3"></line>
      </svg>
      <span>虛線雙箭頭：雙向協作與供應關係</span>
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

    // 綁定產業鏈卡片中的國家跳轉按鈕
    els.supplyChainGrid.querySelectorAll("[data-jump-country]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cid = btn.dataset.jumpCountry;
        selectCountry(cid, { scrollMobile: false });
        document.getElementById("map-section").scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  /* ========================================================================
     三、右側資訊面板渲染（總覽 / 國家六大固定區塊 / 跨國供應鏈關係）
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
        <h3>三個快速看懂的方向</h3>
        <ul class="overview-goals">
          <li><strong>1. 六國各司其職：</strong>美國設計與設備、荷德微影與光學、日本材料與機台、韓國記憶體、臺灣晶圓代工與封測。</li>
          <li><strong>2. 點連線看合作：</strong>地圖上 <strong>4 條彩色弧線</strong> 代表真實的跨國企業供應或分工關係（非實際貨運路線）。</li>
          <li><strong>3. 地區放大更好點：</strong>荷蘭與德國、臺灣與日韓位置相近，建議點地圖上方「<strong>歐洲</strong>」或「<strong>東亞</strong>」按鈕放大檢視。</li>
        </ul>
      </section>

      <section class="panel-section">
        <h3>馬上開始互動</h3>
        <button type="button" class="inline-relation-btn" id="quick-start-demo" style="--rel-color: #1f6f8b">
          <div>
            <strong>試試看：美國 NVIDIA → 臺灣 TSMC</strong>
            <span>看懂「晶片設計」與「晶圓代工」如何跨海分工</span>
          </div>
          <span aria-hidden="true">前往 →</span>
        </button>
      </section>

      <details class="panel-details">
        <summary>查看研究範圍與地圖閱讀原則</summary>
        <p class="panel-text">${escapeHtml(APP_DATA.projectMeta.scopeNote)}</p>
        <p class="panel-text" style="margin-top: 0.45rem;">${escapeHtml(APP_DATA.projectMeta.lineDisclaimer)}</p>
      </details>

      <button type="button" class="back-to-map-btn" data-back-to-map>↑ 回到世界地圖</button>
    `;

    const demoBtn = document.getElementById("quick-start-demo");
    if (demoBtn) {
      demoBtn.addEventListener("click", () => selectRelation("us-tw-foundry", { scrollMobile: false }));
    }
    attachBackToMapHandler(els.panelBody);

    updateMapHighlights();
  }

  /* 國家資訊面板：保留 6 項固定版型，並透過重點標記與折疊收納減少視覺疲勞 */
  function renderCountryPanel(countryId) {
    const country = APP_DATA.countries[countryId];
    if (!country) return;

    els.panelModeTag.textContent = `國家／地區檔案・${country.englishName}`;
    els.panelOverviewBtn.hidden = false;
    els.panelHeading.textContent = country.name;
    els.panelSubtitle.textContent = country.tagline;

    // 產業鏈角色標籤
    const stageTags = country.chainStages
      .map((s) => `<span class="info-tag">${escapeHtml(s)}</span>`)
      .join("");

    // 2. 產業定位重點（自動加粗關鍵字）
    const posHighlights = country.positioning.highlights
      .map((item) => `<li>${formatScannableText(item)}</li>`)
      .join("");

    // 3. 代表企業卡片（精簡版型：名稱 + 國家 + 角色徽章 + 簡明業務）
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

    // 4. 國際合作關係（優先顯示可互動連線按鈕，背景文字收進折疊區）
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
                <span aria-hidden="true">查看連線 →</span>
              </button>`
            )
            .join("")}
        </div>`
      : `<div class="callout-box">第一版地圖暫未繪製未經具體公開合約佐證的跨國連線，不自行補畫未核實關係。</div>`;

    // 5. 競爭優勢分析
    const advantagesHtml = country.advantages.points
      .map((pt) => `<li>${formatScannableText(pt)}</li>`)
      .join("");

    // 6. 資料來源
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

    els.panelBody.innerHTML = `
      <!-- 一句話重點標記卡 -->
      <div class="key-takeaway-box">
        <span class="key-takeaway-label">一句話看懂${escapeHtml(country.name)}定位</span>
        <p class="key-takeaway-text">${escapeHtml(country.keySummary || country.tagline)}</p>
      </div>

      <!-- 1. 基本概念 -->
      <section class="panel-section">
        <div class="panel-section-head">
          <h3><span class="section-num">1</span>基本概念</h3>
          ${renderStatusBadge(country.overview.status)}
        </div>
        <div class="tag-row">${stageTags}</div>
        <details class="panel-details">
          <summary>展開基本概念背景說明</summary>
          <p class="panel-text">${escapeHtml(country.overview.text)}</p>
        </details>
      </section>

      <!-- 2. 產業定位 -->
      <section class="panel-section">
        <div class="panel-section-head">
          <h3><span class="section-num">2</span>產業定位</h3>
          ${renderStatusBadge(country.positioning.status)}
        </div>
        <ul class="panel-list">${posHighlights}</ul>
      </section>

      <!-- 3. 代表企業 -->
      <section class="panel-section">
        <div class="panel-section-head">
          <h3><span class="section-num">3</span>代表企業（${country.companies.length} 家）</h3>
          ${renderStatusBadge("confirmed")}
        </div>
        <div class="company-list">${companiesHtml}</div>
      </section>

      <!-- 4. 國際合作關係 -->
      <section class="panel-section">
        <div class="panel-section-head">
          <h3><span class="section-num">4</span>國際合作關係</h3>
          ${renderStatusBadge(country.cooperationSummary.status)}
        </div>
        ${relatedRelsHtml}
        <details class="panel-details">
          <summary>展開國際合作詳細說明</summary>
          <p class="panel-text">${escapeHtml(country.cooperationSummary.text)}</p>
        </details>
      </section>

      <!-- 5. 競爭優勢分析 -->
      <section class="panel-section">
        <div class="panel-section-head">
          <h3><span class="section-num">5</span>競爭優勢分析</h3>
          ${renderStatusBadge(country.advantages.status)}
        </div>
        <details class="panel-details">
          <summary>展開競爭優勢與風險分析（含事實／推論標記）</summary>
          <ul class="panel-list">${advantagesHtml}</ul>
        </details>
      </section>

      <!-- 6. 資料來源 -->
      <section class="panel-section">
        <div class="panel-section-head">
          <h3><span class="section-num">6</span>資料來源</h3>
        </div>
        <details class="panel-details">
          <summary>查看官方資料來源（共 ${country.sources.length} 筆）</summary>
          <ul class="source-list">${sourcesHtml}</ul>
        </details>
      </section>

      <button type="button" class="back-to-map-btn" data-back-to-map>↑ 回到世界地圖</button>
    `;

    // 綁定面板內的跨國連線切換按鈕
    els.panelBody.querySelectorAll("[data-open-relation]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectRelation(btn.dataset.openRelation, { scrollMobile: false });
      });
    });
    attachBackToMapHandler(els.panelBody);

    els.panelBody.scrollTop = 0;
  }

  /* 跨國供應鏈關係資訊面板 */
  function renderRelationPanel(relationId) {
    const rel = APP_DATA.relations.find((r) => r.id === relationId);
    if (!rel) return;

    const fromCountry = APP_DATA.countries[rel.from];
    const toCountry = APP_DATA.countries[rel.to];

    els.panelModeTag.textContent = `跨國供應鏈關係・${rel.relationType}`;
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
          <h3>涉及國家／地區與企業</h3>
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
        <h3>為什麼這兩個國家會出現在同一條供應鏈上？</h3>
        <p class="panel-text">${escapeHtml(rel.importance)}</p>
      </section>

      <section class="panel-section">
        <h3>具體供應或合作內容</h3>
        <details class="panel-details">
          <summary>展開官方揭露合作細節</summary>
          <p class="panel-text">${escapeHtml(rel.description)}</p>
        </details>
      </section>

      <section class="panel-section">
        <h3>資料來源與提醒</h3>
        <details class="panel-details">
          <summary>查看官方資料來源（共 ${rel.sources.length} 筆）</summary>
          <ul class="source-list">${sourcesHtml}</ul>
          <p class="panel-text" style="margin-top: 0.5rem;"><strong>提醒：</strong>${escapeHtml(APP_DATA.projectMeta.lineDisclaimer)}</p>
        </details>
      </section>

      <button type="button" class="back-to-map-btn" data-back-to-map>↑ 回到世界地圖</button>
    `;

    els.panelBody.querySelectorAll("[data-open-country]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectCountry(btn.dataset.openCountry, { scrollMobile: false });
      });
    });
    attachBackToMapHandler(els.panelBody);

    els.panelBody.scrollTop = 0;
  }

  /* ========================================================================
     四、選取控制與視覺高亮同步
     ======================================================================== */
  function selectCountry(countryId, options = {}) {
    state.selectedType = "country";
    state.selectedId = countryId;
    renderCountryPanel(countryId);
    updateMapHighlights();

    if (options.scrollMobile && window.matchMedia("(max-width: 1080px)").matches) {
      els.panel.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function selectRelation(relationId, options = {}) {
    state.selectedType = "relation";
    state.selectedId = relationId;
    renderRelationPanel(relationId);
    updateMapHighlights();

    if (options.scrollMobile && window.matchMedia("(max-width: 1080px)").matches) {
      els.panel.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function updateMapHighlights() {
    const focusEls = els.layerFocus.querySelectorAll(".map-focus-country");
    const markerEls = els.layerMarkers.querySelectorAll(".country-marker");
    const relEls = els.layerRelations.querySelectorAll(".relation-group");
    const chipEls = els.countryQuickList.querySelectorAll(".country-chip");
    const relCardEls = els.relationQuickList.querySelectorAll(".relation-card-btn");

    // 清除既有狀態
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
     五、地圖縮放與拖曳互動（支援滑鼠滾輪、拖曳、觸控雙指與按鈕控制）
     ======================================================================== */
  const MIN_SCALE = 1;
  const MAX_SCALE = 5.5;
  let didDragRecently = false;

  function clampTransform(scale, tx, ty) {
    const w = MAP_DATA.viewBox.width;
    const h = MAP_DATA.viewBox.height;
    const s = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale));

    // 限制平移範圍，避免地圖被拖到完全看不見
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

    // 放大時適度縮小標記與標籤倍率，讓相鄰國家（如荷蘭與德國）清晰分開
    const markerCounterScale = 1 / Math.pow(scale, 0.58);
    els.layerMarkers.querySelectorAll(".country-marker-inner").forEach((inner) => {
      inner.setAttribute("transform", `scale(${markerCounterScale.toFixed(3)})`);
    });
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

  function clearPresetActiveState() {
    state.activePreset = null;
    document.querySelectorAll("[data-preset]").forEach((btn) => btn.classList.remove("is-active"));
  }

  function clientToSvgCoords(clientX, clientY) {
    const rect = els.svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * MAP_DATA.viewBox.width;
    const y = ((clientY - rect.top) / rect.height) * MAP_DATA.viewBox.height;
    return { x, y };
  }

  function setupMapInteractions() {
    // 視角預設按鈕（全球 / 歐洲 / 東亞 / 北美）
    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => focusPreset(btn.dataset.preset));
    });

    // 放大 / 縮小 / 重置按鈕
    els.zoomInBtn.addEventListener("click", () => {
      zoomAroundPoint(1.35, MAP_DATA.viewBox.width / 2, MAP_DATA.viewBox.height / 2);
    });
    els.zoomOutBtn.addEventListener("click", () => {
      zoomAroundPoint(1 / 1.35, MAP_DATA.viewBox.width / 2, MAP_DATA.viewBox.height / 2);
    });
    els.zoomResetBtn.addEventListener("click", () => focusPreset("global"));

    // 滑鼠滾輪縮放
    els.mapViewport.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const pt = clientToSvgCoords(e.clientX, e.clientY);
        const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
        zoomAroundPoint(factor, pt.x, pt.y);
      },
      { passive: false }
    );

    // 指標拖曳與觸控雙指縮放
    const activePointers = new Map();
    let dragStart = null;
    let pinchStart = null;

    els.mapViewport.addEventListener("pointerdown", (e) => {
      // 只處理滑鼠左鍵或觸控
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

        // 移動超過 6px 才視為拖曳，避免影響單純點擊國家標記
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
        // 短暫延遲重置拖曳旗標，防止剛拖曳完放開滑鼠就誤觸 click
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

    // 點擊地圖空白處可返回總覽（拖曳後除外）
    els.svg.addEventListener("click", () => {
      if (didDragRecently) return;
      renderOverviewPanel();
    });

    // 右側面板的「回到總覽」按鈕
    els.panelOverviewBtn.addEventListener("click", renderOverviewPanel);
  }

  /* ========================================================================
     六、地圖懸停提示框（Tooltip）
     ======================================================================== */
  function showTooltip(event, title, detail) {
    if (event.pointerType === "touch") return; // 觸控裝置點擊即可查看面板，不顯示干擾性懸停框
    els.tooltip.innerHTML = `<strong>${escapeHtml(title)}</strong><span>${escapeHtml(detail)}</span>`;
    els.tooltip.hidden = false;
    moveTooltip(event);
  }

  function moveTooltip(event) {
    if (els.tooltip.hidden) return;
    const rect = els.mapViewport.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // 避免提示框超出地圖右邊界或下邊界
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
     七、啟動初始化
     ======================================================================== */
  function init() {
    // 同步更新頁首版本徽章文字
    const versionBadge = document.getElementById("project-version-badge");
    if (versionBadge && APP_DATA.projectMeta?.version) {
      versionBadge.textContent = APP_DATA.projectMeta.version;
    }

    renderMap();
    renderQuickControls();
    renderSupplyChainSection();
    setupMapInteractions();
    applyTransform({ scale: 1, tx: 0, ty: 0 });
    renderOverviewPanel();
  }

  init();
})();
