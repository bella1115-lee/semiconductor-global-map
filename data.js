/* ==========================================================================
   data.js
   網站的研究資料中心（第二階段：資料核對與官方來源補充版 v0.2）
   --------------------------------------------------------------------------
   把「資料」和「網頁邏輯（app.js）」分開存放，是前端開發的好習慣：
   - 每個重要事實皆區分資料狀態（status），符合研究型網站規範：
     "confirmed" = 已確認事實（可由企業官方網站、年報、SEC 申報文件或官方公告查證）
     "inferred"  = 合理推論（依據已確認之產業分工與公開結構所做的合理推論）
     "pending"   = 尚待查證（尚未取得公開單一數據或官方未公開揭露的細節）
   ========================================================================== */

window.SEMICONDUCTOR_DATA = {
  projectMeta: {
    version: "第三階段體驗優化版（v0.3）",
    scopeNote:
      "本研究地圖嚴格聚焦於美國、荷蘭、德國、日本、韓國與臺灣六個主要參與國家／地區，呈現跨國專業分工與關鍵供應關係。",
    lineDisclaimer:
      "地圖上的連線僅代表跨國產業供應或合作關係，並不代表實際貨物的海空運輸路線。",
    chainDisclaimer:
      "上、中、下游為方便理解的產業鏈分類，並不代表每家企業只參與單一環節（例如 IDM 企業常同時涵蓋設計與製造）。",
  },

  /* 標記視覺分類：讓六個國家／地區在地圖上可依主要產業角色呈現不同標記樣式 */
  roleCategories: {
    design_idm_equip: {
      label: "IC 設計・IDM・製造設備",
      color: "#2b5985",
      shape: "circle",
    },
    lithography: {
      label: "關鍵微影設備・車用晶片",
      color: "#3d7a74",
      shape: "diamond",
    },
    optics_power: {
      label: "精密光學・功率半導體",
      color: "#6c5b8e",
      shape: "triangle",
    },
    equip_material: {
      label: "製造／測試設備・關鍵材料",
      color: "#a86438",
      shape: "square",
    },
    memory_idm: {
      label: "記憶體・整合製造",
      color: "#8c4a5e",
      shape: "hexagon",
    },
    foundry_osat: {
      label: "晶圓代工・IC 設計・封測",
      color: "#1f6f8b",
      shape: "star",
    },
  },

  /* 六個研究國家／地區（嚴格限定此六個） */
  countries: {
    us: {
      id: "us",
      name: "美國",
      englishName: "United States",
      shortCode: "US",
      regionGroup: "americas",
      roleKey: "design_idm_equip",
      tagline: "IC 設計、EDA 軟體與前段製造設備核心重鎮",
      keySummary: "掌握晶片架構設計與前段製程設備，量產高度仰賴海外晶圓代工。",
      chainStages: ["上游：EDA 軟體、製造設備", "中游：IC 設計、IDM"],
      labelOffset: { dx: 0, dy: -22 },
      /* 1. 基本概念 */
      overview: {
        status: "confirmed",
        text: "美國在半導體產業鏈中主要掌握高附加價值的上游製造設備、設計工具，以及中游的晶片架構設計。許多美國代表性晶片企業採行無晶圓廠（Fabless）模式，專注於 GPU、AI 加速晶片與系統平台研發，不自行興建晶圓廠，而是將量產製造委託給海外專業晶圓代工廠。",
      },
      /* 2. 產業定位 */
      positioning: {
        status: "confirmed",
        summary: "在上游前段製程設備與中游 Fabless IC 設計具全球領導地位，同時保有 IDM 與晶圓代工布局。",
        highlights: [
          "IC 設計（Fabless）：如 NVIDIA 不設自有晶圓廠，專注 GPU、SoC 與 AI 網路平台設計，並依賴第三方晶圓代工量產。",
          "半導體製造設備：如 Applied Materials 提供沉積、蝕刻、平坦化等材料工程與前段製程設備，支援先進邏輯與記憶體製造。",
          "IDM 整合製造與代工轉型：如 Intel 具備設計與製造能力，並推進 Intel Foundry 模式與先進製程節點（如 Intel 18A）及先進封裝技術。",
        ],
      },
      /* 3. 代表企業（嚴格保留第一版研究名單） */
      companies: [
        {
          name: "NVIDIA",
          country: "美國",
          business: "圖形處理器（GPU）、系統單晶片（SoC）與資料中心 AI 運算／網路平台設計（Fabless 模式，不擁有自有晶圓廠）。",
          chainRole: "中游：IC 設計（Fabless 無晶圓廠模式）",
          status: "confirmed",
        },
        {
          name: "Intel",
          country: "美國",
          business: "個人電腦與伺服器處理器之設計、自有晶圓製造，並推動內部及外部客戶之 Intel Foundry 代工業務與 3D 封裝（Foveros）。",
          chainRole: "中游：IDM（整合元件製造商，兼具晶片設計與製造）",
          status: "confirmed",
        },
        {
          name: "Applied Materials",
          country: "美國",
          business: "提供晶圓製造所需的沉積、蝕刻、化學機械平坦化（CMP）等材料工程與前段半導體製造設備。",
          chainRole: "上游：半導體製造設備供應商",
          status: "confirmed",
        },
      ],
      /* 4. 國際合作關係 */
      cooperationSummary: {
        status: "confirmed",
        text: "依據 NVIDIA 向美國證交會（SEC）申報的 Form 10-K 年報揭露，其晶圓製造高度依賴台積電（TSMC）等第三方晶圓代工廠與 CoWoS 先進封裝技術；在 AI 系統記憶體方面，亦與韓國 SK hynix 等記憶體大廠合作採用 HBM 高頻寬記憶體。",
        relationIds: ["us-tw-foundry", "us-kr-hbm"],
      },
      /* 5. 競爭優勢分析 */
      advantages: {
        status: "inferred",
        points: [
          "【已確認事實】具備全球頂尖的晶片架構研發能量、軟體生態系（如 CUDA 平台）與前段設備技術（如 Applied Materials 與 Intel 在研發中心的聯合製程探索）。",
          "【合理推論】採 Fabless 模式讓美國設計業者能把資本集中於架構與軟體創新，而不必獨自承擔動輒數百億美元的先進晶圓廠折舊壓力。",
          "【合理推論／風險並存】正如 NVIDIA 年報風險章節所述，高度依賴亞太地區（特別是臺灣）代工與封裝，也使美國晶片供應鏈暴露於地緣政治與產能瓶頸風險。",
        ],
      },
      /* 6. 資料來源 */
      sources: [
        {
          name: "NVIDIA 投資人關係與 SEC Form 10-K 年報（揭露 Fabless 模式與對 TSMC 等外部代工之依賴）",
          url: "https://investor.nvidia.com/",
          year: "2025–2026 年度官方申報文件",
          status: "confirmed",
        },
        {
          name: "Intel 官方網站與年報（Intel Foundry 轉型與先進製程節點說明）",
          url: "https://www.intc.com/",
          year: "2025–2026 年度官方文件",
          status: "confirmed",
        },
        {
          name: "Applied Materials 投資人關係與官方公告（前段設備業務與製程研發合作）",
          url: "https://ir.appliedmaterials.com/",
          year: "2025–2026 年度官方文件",
          status: "confirmed",
        },
      ],
    },

    nl: {
      id: "nl",
      name: "荷蘭",
      englishName: "Netherlands",
      shortCode: "NL",
      regionGroup: "europe",
      roleKey: "lithography",
      tagline: "全球先進微影設備核心節點",
      keySummary: "全球唯一供應 EUV 極紫外光微影設備，是先進製程的關鍵起點。",
      chainStages: ["上游：半導體製造設備", "中游：車用／工業半導體"],
      labelOffset: { dx: -26, dy: -18 },
      overview: {
        status: "confirmed",
        text: "荷蘭在全球半導體產業鏈中掌握最關鍵的上游微影（Lithography）設備技術。從深紫外光（DUV）到極紫外光（EUV）及新一代 High-NA EUV 微影系統，全球先進邏輯與記憶體晶圓廠皆需採購荷蘭微影機台才能推進製程微縮。",
      },
      positioning: {
        status: "confirmed",
        summary: "全球先進微影設備不可替代的製造中心，同時在車用微控制器與車載網路晶片居領先地位。",
        highlights: [
          "微影設備核心：ASML 是目前全球唯一商業化供應 EUV 極紫外光微影設備的企業，並強調「整體微影（Holistic Lithography）」系統整合。",
          "車用與工業半導體：NXP 以汽車電子為最大終端市場，在車用微控制器（MCU）、車內網路（IVN）、雷達與安全連接領域具全球領先地位。",
        ],
      },
      companies: [
        {
          name: "ASML",
          country: "荷蘭",
          business: "半導體微影設備（DUV、EUV 與 High-NA EUV）研發、系統整合與全球晶圓廠現場維護服務。",
          chainRole: "上游：半導體製造設備供應商（唯一商業化 EUV 供應商）",
          status: "confirmed",
        },
        {
          name: "NXP",
          country: "荷蘭",
          business: "車用運算處理架構（如 S32 系列）、車用微控制器（MCU）、車載網路、雷達感測及安全連網半導體。",
          chainRole: "中游：車用、工業與連網半導體企業",
          status: "confirmed",
        },
      ],
      cooperationSummary: {
        status: "confirmed",
        text: "ASML 的 EUV 微影系統仰賴德國 Carl Zeiss SMT 長期共同開發的超高精度光學模組；設備組裝完成後，大量供應給臺灣等地的先進晶圓製造基地，並在當地設有大型工程支援團隊。",
        relationIds: ["de-nl-optics", "nl-tw-lithography"],
      },
      advantages: {
        status: "inferred",
        points: [
          "【已確認事實】ASML 與合作夥伴花費數十年建立 EUV 生態系，年報亦指出少數頂尖邏輯與記憶體客戶即佔其系統銷售極高比重。",
          "【合理推論】高度複雜的跨國系統整合能力（結合德國光學、美國光源等）形成極高的技術與資金進入門檻。",
          "【尚待查證】NXP 各年度確切車用細分市占率需依不同第三方市調機構口徑比對，本研究不直接引用單一未交叉驗證百分比。",
        ],
      },
      sources: [
        {
          name: "ASML 官方年報專區（EUV 技術、全球區域銷售與客戶集中度揭露）",
          url: "https://www.asml.com/en/investors/annual-report",
          year: "2025 年度官方年報",
          status: "confirmed",
        },
        {
          name: "NXP Semiconductors 投資人關係網站（年報與車用終端市場結構）",
          url: "https://investors.nxp.com/",
          year: "2025–2026 年度官方文件",
          status: "confirmed",
        },
      ],
    },

    de: {
      id: "de",
      name: "德國",
      englishName: "Germany",
      shortCode: "DE",
      regionGroup: "europe",
      roleKey: "optics_power",
      tagline: "精密光學子系統與車用／功率半導體重鎮",
      keySummary: "提供 EUV 機台核心光學反射鏡，並主導車用與功率半導體。",
      chainStages: ["上游：關鍵設備零組件（光學系統）", "中游：功率與車用半導體"],
      labelOffset: { dx: 26, dy: 18 },
      overview: {
        status: "confirmed",
        text: "德國憑藉深厚的精密光學工程與汽車工業基礎，在半導體產業鏈中扮演雙重關鍵角色：一方面為荷蘭 ASML 的極紫外光（EUV）微影機台提供核心光學系統，另一方面則在車用與功率半導體領域居全球領先地位。",
      },
      positioning: {
        status: "confirmed",
        summary: "掌握先進微影設備最核心的光學系統，並在車用電子與能源功率半導體具全球領先規模。",
        highlights: [
          "關鍵光學系統：Carl Zeiss SMT 為 ASML EUV 與 High-NA EUV 微影機台研發並供應極高精度反射鏡與光學系統。",
          "功率與車用半導體：Infineon 在全球車用半導體與功率半導體（如 MOSFET、IGBT、碳化矽 SiC 元件）位居領先地位。",
        ],
      },
      companies: [
        {
          name: "Carl Zeiss SMT",
          country: "德國",
          business: "半導體微影設備所需的精密光學系統、EUV 特製反射鏡與光學曝光模組研發製造。",
          chainRole: "上游：半導體製造設備關鍵光學子系統供應商",
          status: "confirmed",
        },
        {
          name: "Infineon",
          country: "德國",
          business: "車用半導體（ATV 事業群佔總營收近半）、功率離散元件與模組（含 SiC 寬能隙材料）、電源與感測系統。",
          chainRole: "中游：功率半導體及車用半導體企業（具 IDM 特性）",
          status: "confirmed",
        },
      ],
      cooperationSummary: {
        status: "confirmed",
        text: "德國 Carl Zeiss SMT 與荷蘭 ASML 在官網共同以「兩家公司、共同事業（two companies, one business）」形容雙方數十年來的策略夥伴關係，共同推進 EUV 與 High-NA EUV 光學微影極限。",
        relationIds: ["de-nl-optics"],
      },
      advantages: {
        status: "inferred",
        points: [
          "【已確認事實】Infineon 在官方年報與產業資料庫中居全球車用半導體與功率半導體領先位置（全集團年營收逾 160 億歐元規模，汽車事業為最大營收支柱）。",
          "【合理推論】德國深厚的超精密光學加工與歐洲汽車製造聚落，讓德國既能切入最先進微影供應鏈上游，也能穩固電動車與工業電源晶片需求。",
        ],
      },
      sources: [
        {
          name: "ZEISS Semiconductor Manufacturing Technology 官方網站（EUV 光學與 ASML 合作夥伴介紹）",
          url: "https://www.zeiss.com/semiconductor-manufacturing-technology/home.html",
          year: "2025–2026 年度官方網站",
          status: "confirmed",
        },
        {
          name: "Infineon Technologies 投資人報告與年報專區（ATV 車用與功率半導體業務說明）",
          url: "https://www.infineon.com/cms/en/about-infineon/investor/reports-and-presentations/",
          year: "2025 年度官方年報",
          status: "confirmed",
        },
      ],
    },

    jp: {
      id: "jp",
      name: "日本",
      englishName: "Japan",
      shortCode: "JP",
      regionGroup: "asia",
      roleKey: "equip_material",
      tagline: "半導體製程材料、製造設備與測試設備強國",
      keySummary: "掌握光阻等關鍵化學材料與塗佈顯影、測試設備，全球晶圓廠不可或缺。",
      chainStages: ["上游：製造設備、關鍵材料", "下游支援：測試設備"],
      labelOffset: { dx: 26, dy: -6 },
      overview: {
        status: "confirmed",
        text: "日本在半導體產業鏈中的核心優勢集中於「上游」的高純度化學材料（如光阻）、前段製程設備（如塗佈顯影機台），以及晶片完工前的自動化測試設備（ATE）。全球各地先進晶圓廠與封測廠在日常量產中都高度仰賴日本供應的材料與機台。",
      },
      positioning: {
        status: "confirmed",
        summary: "全球半導體製程材料、前段塗佈顯影／蝕刻設備與後段自動化測試設備的關鍵供應國。",
        highlights: [
          "塗佈顯影與前段設備：Tokyo Electron（TEL）在晶圓曝光前後的光阻塗佈顯影設備（Coater/Developer）領域具極高全球市占，並涵蓋蝕刻、沉積與清洗設備。",
          "關鍵化學材料：TOK（Tokyo Ohka Kogyo）專精於半導體微影製程所需的光阻液（涵蓋傳統製程至先進 EUV 光阻）與高純度電子化學品。",
          "自動化測試設備：Advantest 為全球主要半導體測試設備（ATE）供應商，負責在晶片出貨前驗證 SoC、記憶體與 AI 處理器的功能正確性。",
        ],
      },
      companies: [
        {
          name: "Tokyo Electron",
          country: "日本",
          business: "晶圓製造所需的塗佈顯影設備（Coater/Developer）、蝕刻、成膜、清洗設備及晶圓探針台（Prober）。",
          chainRole: "上游：半導體製造設備供應商",
          status: "confirmed",
        },
        {
          name: "TOK（Tokyo Ohka Kogyo）",
          country: "日本",
          business: "半導體微影光阻（含 g-line、i-line、KrF、ArF 至 EUV 光阻）、高純度化學品與先進 3D 封裝／TSV 相關材料。",
          chainRole: "上游：半導體材料供應商",
          status: "confirmed",
        },
        {
          name: "Advantest",
          country: "日本",
          business: "針對 SoC、記憶體、功率元件與 AI 處理器的半導體自動化測試設備（ATE）與測試解決方案。",
          chainRole: "上游／下游支援：半導體測試設備供應商",
          status: "confirmed",
        },
      ],
      cooperationSummary: {
        status: "pending",
        text: "日本三家代表企業（TEL、TOK、Advantest）廣泛供應全球各地晶圓廠與封測廠（如 TEL 探針台與 Advantest 測試系統亦會在矽光子／先進封裝測試生態中整合協作）。為遵守「不任意繪製未經具體公開合約佐證的單一跨國企業交易連線」原則，第一版與第二版地圖維持不自行補畫未核實的點對點跨國連線。",
        relationIds: [],
      },
      advantages: {
        status: "inferred",
        points: [
          "【已確認事實】TEL 在光阻塗佈顯影設備、TOK 在各世代光阻材料、Advantest 在 ATE 測試機台均為全球主要供應商，直接支撐先進製程與先進封裝量產。",
          "【合理推論】雖然日本先進邏輯晶圓代工產能佔比較東亞鄰國低，但在「材料純度控制與專精設備」的隱形關鍵環節具高度不可替代性。",
        ],
      },
      sources: [
        {
          name: "Tokyo Electron（TEL）官方投資人關係網站（核心設備業務與技術說明）",
          url: "https://www.tel.com/ir/index.html",
          year: "2025–2026 年度官方文件",
          status: "confirmed",
        },
        {
          name: "Tokyo Ohka Kogyo（TOK）官方整合報告／年報專區（光阻與電子材料業務）",
          url: "https://www.tok.co.jp/ir/library/annual.html",
          year: "2025 年度整合報告",
          status: "confirmed",
        },
        {
          name: "Advantest 官方投資人專區（ATE 半導體測試設備業務介紹）",
          url: "https://www.advantest.com/en/investors/",
          year: "2025–2026 年度官方文件",
          status: "confirmed",
        },
      ],
    },

    kr: {
      id: "kr",
      name: "韓國",
      englishName: "South Korea",
      shortCode: "KR",
      regionGroup: "asia",
      roleKey: "memory_idm",
      tagline: "全球記憶體（DRAM、NAND、HBM）核心製造基地",
      keySummary: "供應全球主力 DRAM、NAND 與 AI 伺服器關鍵的高頻寬記憶體 HBM。",
      chainStages: ["中游：IDM、晶圓製造", "下游／關鍵產品：記憶體"],
      labelOffset: { dx: -8, dy: -22 },
      overview: {
        status: "confirmed",
        text: "韓國是全球記憶體半導體的核心製造重鎮，在標準型 DRAM、企業級 NAND Flash（eSSD）與 AI 伺服器不可或缺的高頻寬記憶體（HBM）領域具舉足輕重的地位。韓國大型企業亦同時具備邏輯晶片設計與晶圓代工能力。",
      },
      positioning: {
        status: "confirmed",
        summary: "全球記憶體製造核心，並跨足先進邏輯晶片設計與晶圓代工之整合製造基地。",
        highlights: [
          "記憶體領導地位：SK hynix 與 Samsung Electronics 共同構成全球高頻寬記憶體（HBM）、伺服器 DRAM 與企業級 NAND 的主力供應陣容。",
          "AI 時代的記憶體關鍵性：從 HBM3、HBM3E 演進至結合客製化邏輯基底晶粒（Base Die）的 HBM4，記憶體已從配角成為決定 AI 算力瓶頸的關鍵。",
        ],
      },
      companies: [
        {
          name: "Samsung Electronics",
          country: "韓國",
          business: "涵蓋 DRAM／NAND／HBM 記憶體半導體、系統晶片（System LSI）設計與晶圓代工製造業務。",
          chainRole: "中游／下游：IDM、晶圓製造與記憶體供應商",
          status: "confirmed",
        },
        {
          name: "SK hynix",
          country: "韓國",
          business: "專注於 DRAM、NAND Flash 與高頻寬記憶體（HBM3／HBM3E／HBM4）研發與製造，並投資美國印第安納州先進封裝產線。",
          chainRole: "下游（研究分類）：記憶體供應商",
          status: "confirmed",
        },
      ],
      cooperationSummary: {
        status: "confirmed",
        text: "根據 SK hynix 官方新聞室於 2026 年發布的公告，SK hynix 與美國 NVIDIA 建立多年期技術與 AI 基礎設施記憶體供應合作，涵蓋 HBM3、HBM3E 至新一代 HBM4 共同開發，為現代 AI 加速器系統提供高速記憶體支援。",
        relationIds: ["us-kr-hbm"],
      },
      advantages: {
        status: "inferred",
        points: [
          "【已確認事實】SK hynix 率先量產並供應 HBM3 予 NVIDIA AI GPU，且持續推進 HBM3E 與 HBM4 研發；Samsung 亦於記憶體與 HBM4 世代積極競逐。",
          "【合理推論】記憶體製造高度仰賴龐大資本支出與長期製程良率累積，韓國雙雄藉規模經濟與 HBM 堆疊技術建立高門檻。",
          "【尚待查證】各機構統計之 2026 年 HBM 季度市占率會隨出貨時程浮動，本研究不在固定資料中寫死單一季度市占數字。",
        ],
      },
      sources: [
        {
          name: "Samsung Semiconductor 官方網站（記憶體、邏輯晶片與晶圓代工業務介紹）",
          url: "https://semiconductor.samsung.com/",
          year: "2025–2026 年度官方網站",
          status: "confirmed",
        },
        {
          name: "SK hynix 官方新聞室（與 NVIDIA 之 HBM 供應與多年期技術合作公告）",
          url: "https://news.skhynix.com/",
          year: "2026 年官方新聞與產品公告",
          status: "confirmed",
        },
      ],
    },

    tw: {
      id: "tw",
      name: "臺灣",
      englishName: "Taiwan",
      shortCode: "TW",
      regionGroup: "asia",
      roleKey: "foundry_osat",
      tagline: "全球專業晶圓代工與封裝測試核心樞紐",
      keySummary: "具備完整「設計 → 專業晶圓代工 → 封裝測試」聚落，承接全球先進晶片製造。",
      chainStages: ["中游：IC 設計、晶圓代工", "下游：封裝測試"],
      labelOffset: { dx: -24, dy: 22 },
      overview: {
        status: "confirmed",
        text: "臺灣建立了全球最完整的半導體垂直分工聚落，從中游 Fabless IC 設計、純晶圓代工（Pure-Play Foundry），到下游專業委外封裝測試（OSAT）皆具全球領先規模。透過不與客戶競爭的「專業晶圓代工」模式，臺灣承接來自美國等全球晶片設計公司的先進製程量產需求。",
      },
      positioning: {
        status: "confirmed",
        summary: "全球先進晶圓代工與 OSAT 封裝測試核心樞紐，並擁有具國際規模的行動與連網 IC 設計公司。",
        highlights: [
          "專業晶圓代工（Foundry）：TSMC 為全球最大純晶圓代工廠，主導 5nm、3nm 等先進製程並提供 CoWoS（3DFabric）先進封裝技術。",
          "IC 設計（Fabless）：MediaTek 為臺灣最大 IC 設計公司，專注行動通訊（如天璣系列）、無線連網與邊緣 AI 晶片設計。",
          "封裝測試（OSAT）：ASE（日月光投控）為全球最大委外封裝測試服務商，負責晶圓切割後的封裝、系統級封裝（SiP）與最終測試。",
        ],
      },
      companies: [
        {
          name: "TSMC（台積電）",
          country: "臺灣",
          business: "全球最大專業積體電路製造服務（Pure-Play Foundry），涵蓋先進邏輯製程與 3DFabric／CoWoS 先進封裝。",
          chainRole: "中游：專業晶圓代工（Foundry）",
          status: "confirmed",
        },
        {
          name: "MediaTek（聯發科）",
          country: "臺灣",
          business: "智慧型手機系統單晶片（SoC）、無線連網、智慧裝置與邊緣 AI 晶片設計（Fabless 模式，委託晶圓代工廠製造）。",
          chainRole: "中游：IC 設計（Fabless 無晶圓廠模式）",
          status: "confirmed",
        },
        {
          name: "ASE（日月光）",
          country: "臺灣",
          business: "半導體晶片封裝、系統級封裝（SiP）、扇出型／2.5D／3D 先進封裝及積體電路測試服務。",
          chainRole: "下游：封裝測試服務（OSAT）",
          status: "confirmed",
        },
      ],
      cooperationSummary: {
        status: "confirmed",
        text: "臺灣處於全球供應鏈的製造交會點：一方面向荷蘭 ASML 採購 DUV／EUV 微影設備並於本地（新竹、臺中、臺南、高雄等地晶圓廠）進行量產；另一方面為美國 NVIDIA 等無晶圓廠設計公司提供先進晶圓代工與 CoWoS 先進封裝服務。",
        relationIds: ["us-tw-foundry", "nl-tw-lithography"],
      },
      advantages: {
        status: "inferred",
        points: [
          "【已確認事實】在臺灣本土形成「設計（如 MediaTek）→ 代工（TSMC）→ 封測（ASE）」高度密集且緊密協作的完整供應鏈生態。",
          "【合理推論】科學園區聚落大幅縮短晶圓試產、工程驗證與封測出貨的溝通與運輸距離，使先進製程能快速達到高良率量產。",
          "【合理推論／風險並存】全球先進邏輯晶片高度集中於臺灣生產，同時也使國際客戶在年報中將地理集中度與供應中斷列為重要風險考量。",
        ],
      },
      sources: [
        {
          name: "TSMC 台積電投資人關係網站（年報、Form 20-F 與先進製程／3DFabric 技術說明）",
          url: "https://investor.tsmc.com/english",
          year: "2025 年度年報與 Form 20-F",
          status: "confirmed",
        },
        {
          name: "MediaTek 聯發科投資人關係網站（年報與 Fabless 業務介紹）",
          url: "https://corp.mediatek.com/investor-relations",
          year: "2025 年度官方年報",
          status: "confirmed",
        },
        {
          name: "ASE 日月光投控官方網站（年報、永續報告與 OSAT 封測服務介紹）",
          url: "https://www.aseglobal.com/",
          year: "2025 年度年報",
          status: "confirmed",
        },
      ],
    },
  },

  /* 跨國供應鏈關係（嚴格核對官方年報、新聞室與企業合作頁面） */
  relations: [
    {
      id: "us-tw-foundry",
      name: "美國 NVIDIA → 臺灣 TSMC",
      shortLabel: "NVIDIA → TSMC（晶圓代工）",
      from: "us",
      to: "tw",
      direction: "one-way",
      countriesInvolved: ["美國", "臺灣"],
      companiesInvolved: ["NVIDIA（美國）", "TSMC 台積電（臺灣）"],
      relationType: "晶片設計與晶圓代工",
      keySummary: "美國專注設計晶片架構（Fabless），交由臺灣專業晶圓代工與先進封裝量產。",
      color: "#1f6f8b",
      arcOffset: { dx: 0, dy: 96 },
      description:
        "根據 NVIDIA 官方 SEC Form 10-K 年報，NVIDIA 採行無晶圓廠（Fabless）模式，不擁有任何晶圓製造廠，而是高度依賴第三方晶圓代工廠——主要為臺灣的台積電（TSMC）——進行晶圓製造，並採用台積電的 CoWoS（Chip-on-Wafer-on-Substrate）先進封裝技術生產 AI 加速晶片。",
      importance:
        "這條連線具體呈現了「晶片設計」與「晶圓製造」分離的全球垂直分工：美國企業專注架構研發與軟體生態，臺灣專業晶圓代工廠則匯聚全球訂單、承擔龐大建廠與製程研發投資。兩國高度互補，但也使高階 AI 晶片供應緊密連動美臺兩地產能與地緣環境。",
      status: "confirmed",
      sources: [
        {
          name: "NVIDIA 投資人關係與 SEC Form 10-K 年報（揭露 Fabless 模式、TSMC 代工及 CoWoS 先進封裝依賴）",
          url: "https://investor.nvidia.com/",
          year: "2025–2026 年度官方申報文件",
          status: "confirmed",
        },
        {
          name: "TSMC 投資人關係網站（純晶圓代工與 3DFabric 先進封裝技術說明）",
          url: "https://investor.tsmc.com/english",
          year: "2025 年度年報與 Form 20-F",
          status: "confirmed",
        },
      ],
    },
    {
      id: "de-nl-optics",
      name: "德國 Carl Zeiss SMT → 荷蘭 ASML",
      shortLabel: "Carl Zeiss SMT → ASML（光學系統）",
      from: "de",
      to: "nl",
      direction: "one-way",
      countriesInvolved: ["德國", "荷蘭"],
      companiesInvolved: ["Carl Zeiss SMT（德國）", "ASML（荷蘭）"],
      relationType: "關鍵光學系統供應",
      keySummary: "單一台 EUV 微影機台，仰賴德荷兩國數十年共同開發的光學與機電整合。",
      color: "#6c5b8e",
      arcOffset: { dx: -2, dy: -42 },
      description:
        "德國 Carl Zeiss SMT（蔡司半導體製造技術部門）為荷蘭 ASML 的極紫外光（EUV）及新一代 High-NA EUV 微影設備研發並供應極高精度的核心光學系統與特製反射鏡模組。雙方在官方網站皆將此長期深度協作形容為「兩家公司、共同事業（two companies, one business）」。",
      importance:
        "極紫外光波長極短，會被一般玻璃透鏡吸收，因此必須靠蔡司製造極致平整的精密反射鏡系統來聚焦光束。這段跨國關係證明，即便是單一台半導體製造設備，背後也仰賴德荷兩國數十年的跨界研發協作，無法由單一國家獨立完成。",
      status: "confirmed",
      sources: [
        {
          name: "ZEISS SMT 官方網站（說明作為 ASML 策略光學夥伴共同開發 EUV 與 High-NA 光學系統）",
          url: "https://www.zeiss.com/semiconductor-manufacturing-technology/home.html",
          year: "2025–2026 年度官方網站",
          status: "confirmed",
        },
        {
          name: "ASML 官方年報專區（揭露創新生態系與關鍵光學子系統共同開發模式）",
          url: "https://www.asml.com/en/investors/annual-report",
          year: "2025 年度官方年報",
          status: "confirmed",
        },
      ],
    },
    {
      id: "us-kr-hbm",
      name: "美國 NVIDIA ↔ 韓國 SK hynix",
      shortLabel: "NVIDIA ↔ SK hynix（HBM 記憶體）",
      from: "us",
      to: "kr",
      direction: "two-way",
      countriesInvolved: ["美國", "韓國"],
      companiesInvolved: ["NVIDIA（美國）", "SK hynix（韓國）"],
      relationType: "記憶體供應與技術協作",
      keySummary: "AI GPU 算力需要搭配韓國 HBM 高頻寬記憶體，才能突破資料傳輸瓶頸。",
      color: "#8c4a5e",
      arcOffset: { dx: 0, dy: -92 },
      description:
        "韓國 SK hynix 是高頻寬記憶體（HBM）的主要供應商，從 HBM3、HBM3E 供應給 NVIDIA 的資料中心 AI GPU（如 H100 與 Blackwell 架構），並於 2026 年與 NVIDIA 達成多年期技術合作，共同開發新一代 HBM4 記憶體，同時在晶片設計模擬中導入 NVIDIA AI 工具。",
      importance:
        "AI 模型訓練與推論需要極大的資料吞吐速度，光靠運算晶片本身仍會受限於記憶體頻寬（俗稱「記憶體牆」），因此必須搭配韓國的高頻寬記憶體。這條雙向連線顯示美國運算架構設計與韓國高階記憶體技術之間緊密的協同演進。",
      status: "confirmed",
      sources: [
        {
          name: "SK hynix 官方新聞室（HBM3／HBM3E 驗證供應與 2026 年 NVIDIA 多年期技術合作公告）",
          url: "https://news.skhynix.com/",
          year: "2026 年官方新聞公告",
          status: "confirmed",
        },
        {
          name: "NVIDIA 投資人關係網站（資料中心 AI 系統架構與供應鏈說明）",
          url: "https://investor.nvidia.com/",
          year: "2025–2026 年度官方文件",
          status: "confirmed",
        },
      ],
    },
    {
      id: "nl-tw-lithography",
      name: "荷蘭 ASML → 臺灣晶圓製造業者",
      shortLabel: "ASML → 臺灣晶圓製造業者（微影設備）",
      from: "nl",
      to: "tw",
      direction: "one-way",
      countriesInvolved: ["荷蘭", "臺灣"],
      companiesInvolved: ["ASML（荷蘭）", "臺灣晶圓製造業者（含台積電等）"],
      relationType: "微影設備供應",
      keySummary: "臺灣先進製程量產高度依賴荷蘭微影機台，展現歐亞跨洲供應鏈互賴。",
      color: "#3d7a74",
      arcOffset: { dx: 18, dy: -66 },
      description:
        "荷蘭 ASML 提供晶圓製造不可或缺的 DUV 與 EUV 微影設備，並於臺灣設有龐大的現場工程安裝與維護服務團隊。依據 ASML 與台積電（TSMC）年報揭露，臺灣是 ASML 系統銷售與服務的重要區域重心，而 TSMC 亦在年報風險章節指出先進微影設備高度仰賴單一來源供應商。",
      importance:
        "註：ASML 年報基於客戶保密原則通常不直接點名個別客戶名稱，但透過「區域銷售集中於臺灣」及「TSMC 年報對單一 EUV 設備供應商的依賴揭露」，可確認「歐洲上游微影設備 → 臺灣先進晶圓量產」是全球供應鏈最核心的跨洲連結之一。",
      status: "confirmed",
      sources: [
        {
          name: "ASML 官方年報專區（揭露臺灣區域現場支援、區域銷售分布與少數邏輯／記憶體客戶集中度）",
          url: "https://www.asml.com/en/investors/annual-report",
          year: "2025 年度官方年報",
          status: "confirmed",
        },
        {
          name: "TSMC 投資人關係網站（年報揭露對單一關鍵微影設備供應商之依賴與先進製程布局）",
          url: "https://investor.tsmc.com/english",
          year: "2025 年度年報與 Form 20-F",
          status: "confirmed",
        },
      ],
    },
  ],

  /* 網站下方的半導體產業鏈三層簡介 */
  supplyChainTiers: [
    {
      id: "upstream",
      stage: "上游",
      english: "Upstream",
      subtitle: "研發工具、精密機台與關鍵原料",
      accentColor: "#3d7a74",
      items: [
        {
          name: "EDA 軟體",
          desc: "協助工程師繪製與驗證數十億顆電晶體電路的電子設計自動化軟體。",
        },
        {
          name: "半導體製造設備",
          desc: "微影、塗佈顯影、蝕刻、沉積、測試等精密機台（如 ASML、Applied Materials、Tokyo Electron、Advantest 及光學系統供應商 Carl Zeiss SMT）。",
        },
        {
          name: "半導體材料",
          desc: "矽晶圓、光阻液、高純度電子化學品等製程耗材（如日本 TOK）。",
        },
      ],
      relatedCountries: ["us", "nl", "de", "jp"],
    },
    {
      id: "midstream",
      stage: "中游",
      english: "Midstream",
      subtitle: "將電路藍圖實際製造在矽晶圓上",
      accentColor: "#1f6f8b",
      items: [
        {
          name: "IC 設計（Fabless）",
          desc: "專注設計晶片功能與電路架構，不自行設廠製造（如 NVIDIA、聯發科 MediaTek）。",
        },
        {
          name: "晶圓代工（Foundry）",
          desc: "接受各家 IC 設計公司委託，專門負責高良率晶圓製造（如台積電 TSMC）。",
        },
        {
          name: "IDM（整合元件製造商）",
          desc: "從晶片設計、製造到部分封測皆由自家整合執行（如 Intel、Samsung、Infineon、NXP 等具備整合能力之業者）。",
        },
      ],
      relatedCountries: ["us", "tw", "kr", "de", "nl"],
    },
    {
      id: "downstream",
      stage: "下游",
      english: "Downstream",
      subtitle: "晶片保護、功能驗證與記憶體產品整合",
      accentColor: "#8c4a5e",
      items: [
        {
          name: "封裝測試（OSAT）",
          desc: "將晶圓切割成單顆裸晶、進行保護封裝（含先進封裝）並測試品質（如日月光 ASE）。",
        },
        {
          name: "記憶體",
          desc: "DRAM、NAND Flash 與 AI 運算核心的高頻寬記憶體 HBM（如 Samsung Electronics、SK hynix）。",
        },
      ],
      relatedCountries: ["tw", "kr"],
    },
  ],
};
