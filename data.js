/* ==========================================================================
   data.js
   網站的研究資料中心（v0.6 明亮精準報告版）
   --------------------------------------------------------------------------
   - 嚴格保留六個研究國家／地區、15 家代表企業、4 條跨國關係與官方來源
   - 文字全面改為白話、好口頭解釋的重點，專注於「各國優勢、代表企業、全球合作」
   - 每個重要事實皆區分資料狀態（status）：
     "confirmed" = 已確認事實（可由官方網站、年報或官方公告查證）
     "inferred"  = 合理推論（依據已確認產業分工結構之合理推論）
     "pending"   = 待查證（官方未公開單一細節，不自行編造）
   ========================================================================== */

window.SEMICONDUCTOR_DATA = {
  projectMeta: {
    version: "v0.6 亮暗雙模式報告版",
    scopeNote:
      "本研究地圖聚焦於美國、荷蘭、德國、日本、韓國與臺灣六個主要參與國家／地區，呈現各國優勢、代表企業與跨國合作關係。",
    lineDisclaimer:
      "地圖上的連線代表跨國產業供應或合作關係，不代表實際貨物的海空運輸路線。",
    chainDisclaimer:
      "上、中、下游為方便理解的分類，不代表每家企業只參與單一環節。",
  },

  /* 高對比飽和配色（在明亮淺色地圖與教室投影幕上都清楚好辨識） */
  roleCategories: {
    design_idm_equip: {
      label: "IC 設計・IDM・製造設備",
      color: "#1d5fa3",
      shape: "circle",
    },
    lithography: {
      label: "關鍵微影設備・車用晶片",
      color: "#0f766e",
      shape: "diamond",
    },
    optics_power: {
      label: "精密光學・功率半導體",
      color: "#6d28d9",
      shape: "triangle",
    },
    equip_material: {
      label: "製造／測試設備・關鍵材料",
      color: "#b45309",
      shape: "square",
    },
    memory_idm: {
      label: "記憶體・整合製造",
      color: "#be123c",
      shape: "hexagon",
    },
    foundry_osat: {
      label: "晶圓代工・IC 設計・封測",
      color: "#0284c7",
      shape: "star",
    },
  },

  countries: {
    us: {
      id: "us",
      name: "美國",
      englishName: "United States",
      shortCode: "US",
      regionGroup: "americas",
      roleKey: "design_idm_equip",
      tagline: "掌握晶片設計架構、軟體生態與前段製造設備",
      chainStages: ["上游：製造設備", "中游：IC 設計、IDM"],
      labelOffset: { dx: 0, dy: -22 },
      keySummary: "強項在「設計晶片大腦」與「製造晶圓的機器」，再把實際生產交給海外代工廠。",
      overview: {
        status: "confirmed",
        text: "美國是半導體技術的重要發源地，現在主要掌握最前端的晶片設計與製造設備。許多美國設計公司不自己蓋晶圓廠，而是專心設計晶片與軟體，再交給臺灣等地的晶圓代工廠製造。",
      },
      positioning: {
        status: "confirmed",
        summary: "強項在「IC 設計」與「半導體製造設備」，同時保留自有設計與製造並行的企業。",
        highlights: [
          "IC 設計（無晶圓廠）：像 NVIDIA 專心設計 AI 與繪圖晶片，不自己蓋晶圓廠，讓資金集中用在研發。",
          "前段製造設備：像 Applied Materials 製造晶圓廠需要的核心機台，供應全球各大晶圓廠。",
          "整合設計與製造（IDM）：像 Intel 同時做電腦晶片設計與自家晶圓製造，並發展對外代工服務。",
        ],
      },
      companies: [
        {
          name: "NVIDIA",
          country: "美國",
          business: "設計 AI 運算晶片與顯示卡核心（GPU），自己不蓋工廠，委託外部晶圓代工廠生產。",
          chainRole: "中游：IC 設計（Fabless 無晶圓廠）",
          status: "confirmed",
        },
        {
          name: "Intel",
          country: "美國",
          business: "設計並自己製造電腦與伺服器處理器，也正積極發展幫其他公司代工晶片的業務。",
          chainRole: "中游：IDM（自己設計也自己製造）",
          status: "confirmed",
        },
        {
          name: "Applied Materials",
          country: "美國",
          business: "製造半導體前段製程需要的精密機器（例如把材料薄膜鍍上晶圓、蝕刻與磨平表面的設備）。",
          chainRole: "上游：半導體製造設備",
          status: "confirmed",
        },
      ],
      cooperationSummary: {
        status: "confirmed",
        text: "美國設計公司高度依賴臺灣的先進晶圓代工（如 NVIDIA 交由台積電生產），同時搭配韓國供應的高速記憶體（HBM），才能組成完整的 AI 運算系統。",
        relationIds: ["us-tw-foundry", "us-kr-hbm"],
      },
      advantages: {
        status: "inferred",
        points: [
          "【已確認事實】擁有全球領先的晶片架構研發能力、軟體生態（例如 AI 開發平台），以及前段設備技術。",
          "【合理推論】不用自己負擔數百億美元的蓋廠成本，能把資源集中在高毛利的晶片設計與系統創新。",
          "【合理推論】但也因為製造環節多在海外，在官方年報中會把海外產能集中列為供應鏈風險之一。",
        ],
      },
      sources: [
        {
          name: "NVIDIA 投資人關係與官方年報（說明無晶圓廠模式與外部代工合作）",
          url: "https://investor.nvidia.com/",
          year: "2025–2026 年度官方文件",
          status: "confirmed",
        },
        {
          name: "Intel 官方網站與年報（IDM 與代工轉型業務說明）",
          url: "https://www.intc.com/",
          year: "2025–2026 年度官方文件",
          status: "confirmed",
        },
        {
          name: "Applied Materials 投資人關係網站（製造設備業務介紹）",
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
      tagline: "全球唯一商業化供應 EUV 微影設備的核心國家",
      chainStages: ["上游：微影設備", "中游：車用／工業晶片"],
      labelOffset: { dx: -26, dy: -18 },
      keySummary: "沒有荷蘭的極紫外光（EUV）微影機，全球就做不出最先進的奈米晶片。",
      overview: {
        status: "confirmed",
        text: "荷蘭雖然國土不大，卻掌握了先進晶片製造最關鍵的「微影設備」。這台機器負責把極細微的電路圖案曝光印在矽晶圓上，是全球先進晶圓廠都必須採購的核心設備。",
      },
      positioning: {
        status: "confirmed",
        summary: "掌握全球先進微影設備，同時也是車用與工業晶片的重要供應國。",
        highlights: [
          "EUV 微影設備唯一供應商：ASML 是目前全世界唯一能商業化供應 EUV 極紫外光微影機的企業。",
          "車用與工業晶片：NXP 專攻汽車電子、車載網路與安全感測晶片，是全球車用晶片大廠之一。",
        ],
      },
      companies: [
        {
          name: "ASML",
          country: "荷蘭",
          business: "研發與組裝半導體微影設備，是目前全球唯一商業化供應 EUV 極紫外光微影機的公司。",
          chainRole: "上游：半導體製造設備（微影機）",
          status: "confirmed",
        },
        {
          name: "NXP",
          country: "荷蘭",
          business: "製造汽車電子、工業控制、感測雷達與安全連網等專用半導體晶片。",
          chainRole: "中游：車用與工業半導體",
          status: "confirmed",
        },
      ],
      cooperationSummary: {
        status: "confirmed",
        text: "ASML 的微影機裡最重要的光學鏡片系統來自德國蔡司（Carl Zeiss SMT）；機器組裝完成後，大量運往臺灣等地的先進晶圓廠使用，並在臺灣設有大型支援團隊。",
        relationIds: ["de-nl-optics", "nl-tw-lithography"],
      },
      advantages: {
        status: "inferred",
        points: [
          "【已確認事實】花費數十年建立跨國技術生態，少數頂尖晶圓廠客戶即佔其高階設備銷售極大比重。",
          "【合理推論】整合了光學、光源與超精密機電技術，其他公司短期內極難追趕，形成極高的技術門檻。",
          "【待查證】NXP 各細分車用市場的確切百分比因統計口徑不同，本研究不直接引用單一未交叉比對數字。",
        ],
      },
      sources: [
        {
          name: "ASML 官方年報專區（EUV 技術與全球區域銷售說明）",
          url: "https://www.asml.com/en/investors/annual-report",
          year: "2025 年度官方年報",
          status: "confirmed",
        },
        {
          name: "NXP Semiconductors 投資人關係網站（車用與工業業務說明）",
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
      tagline: "微影設備的核心光學眼睛 ＋ 車用與電源晶片強國",
      chainStages: ["上游：關鍵光學系統", "中游：功率與車用晶片"],
      labelOffset: { dx: 26, dy: 18 },
      keySummary: "為荷蘭 ASML 打造極精密的光學鏡片，同時自己也是全球車用與電源晶片大國。",
      overview: {
        status: "confirmed",
        text: "德國靠著百年累積的精密光學與汽車工業實力，在半導體供應鏈中扮演兩個重要角色：向上為微影機提供關鍵光學系統，向中游則供應電動車與工業所需的電源管理晶片。",
      },
      positioning: {
        status: "confirmed",
        summary: "提供 EUV 微影機必備的光學核心，並領先全球車用與功率（電源控制）半導體。",
        highlights: [
          "EUV 的精密光學系統：Carl Zeiss SMT 製造極致平整的反射鏡與光學模組，讓極紫外光能精準聚焦到晶圓上。",
          "車用與功率半導體：Infineon 在車用晶片與高效率電源控制元件領域位居全球領先地位。",
        ],
      },
      companies: [
        {
          name: "Carl Zeiss SMT",
          country: "德國",
          business: "為半導體微影設備研發與製造超高精度的光學系統與反射鏡模組。",
          chainRole: "上游：關鍵光學系統供應商",
          status: "confirmed",
        },
        {
          name: "Infineon",
          country: "德國",
          business: "生產電動車、工業電源與能源管理所需的功率半導體及車用控制晶片。",
          chainRole: "中游：車用與功率半導體（具 IDM 特性）",
          status: "confirmed",
        },
      ],
      cooperationSummary: {
        status: "confirmed",
        text: "德國蔡司（Carl Zeiss SMT）與荷蘭 ASML 長期密切合作，官網以「兩家公司、共同事業」形容雙方關係，聯手推進最先進的微影光學技術。",
        relationIds: ["de-nl-optics"],
      },
      advantages: {
        status: "inferred",
        points: [
          "【已確認事實】Infineon 為全球車用與功率半導體領先企業（年營收逾 160 億歐元規模，汽車事業為最大支柱）。",
          "【合理推論】深厚的精密光學加工技術與歐洲汽車工業聚落，讓德國在設備核心零組件與車用晶片上都很難被取代。",
        ],
      },
      sources: [
        {
          name: "ZEISS SMT 官方網站（說明與 ASML 共同開發 EUV 光學系統）",
          url: "https://www.zeiss.com/semiconductor-manufacturing-technology/home.html",
          year: "2025–2026 年度官方網站",
          status: "confirmed",
        },
        {
          name: "Infineon 投資人報告專區（車用與功率半導體年報）",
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
      tagline: "掌握關鍵化學材料（光阻）、製造設備與晶片測試機台",
      chainStages: ["上游：製造設備、關鍵材料", "下游支援：測試設備"],
      labelOffset: { dx: 26, dy: -6 },
      keySummary: "雖然先進晶圓代工廠較少，但全球晶圓廠都離不開日本的高純度材料與精密機台。",
      overview: {
        status: "confirmed",
        text: "日本把重心放在晶片製造過程中的「隱形關鍵環節」：包含塗在晶圓上的高純度光阻液、塗佈顯影機台，以及晶片完工後用來檢查功能是否正常的測試設備。",
      },
      positioning: {
        status: "confirmed",
        summary: "全球半導體化學材料、塗佈顯影設備與自動化測試機台的核心供應來源。",
        highlights: [
          "製程設備：Tokyo Electron（TEL）生產光阻塗佈顯影機、蝕刻與清洗等晶圓製造設備。",
          "關鍵化學材料：TOK 生產微影製程不可或缺的光阻液（從傳統製程到最新 EUV 光阻）與高純度化學品。",
          "測試設備：Advantest 製造晶片出貨前的自動化測試機台，確保 AI 晶片、手機晶片與記憶體都能正常運作。",
        ],
      },
      companies: [
        {
          name: "Tokyo Electron",
          country: "日本",
          business: "製造晶圓廠需要的光阻塗佈顯影設備、蝕刻、成膜與清洗等半導體製程機台。",
          chainRole: "上游：半導體製造設備",
          status: "confirmed",
        },
        {
          name: "TOK（Tokyo Ohka Kogyo）",
          country: "日本",
          business: "研發與生產微影製程需要的光阻液（含 EUV 光阻）與高純度電子化學材料。",
          chainRole: "上游：半導體材料",
          status: "confirmed",
        },
        {
          name: "Advantest",
          country: "日本",
          business: "提供半導體自動化測試設備，在晶片出貨前檢查運算晶片與記憶體的品質。",
          chainRole: "上游／下游支援：半導體測試設備",
          status: "confirmed",
        },
      ],
      cooperationSummary: {
        status: "pending",
        text: "日本設備與材料業者廣泛供應全球各地晶圓廠與封測廠。為遵守「不自行繪製未經單一合約佐證的點對點連線」研究原則，地圖暫不畫出日本的單一企業連線。",
        relationIds: [],
      },
      advantages: {
        status: "inferred",
        points: [
          "【已確認事實】TEL 的塗佈顯影設備、TOK 的光阻材料與 Advantest 的測試機台皆居全球主要供應商地位。",
          "【合理推論】化學材料純度控制與精密機械需要幾十年的經驗累積，讓日本在供應鏈上游具有極高的不可替代性。",
        ],
      },
      sources: [
        {
          name: "Tokyo Electron（TEL）官方投資人關係網站",
          url: "https://www.tel.com/ir/index.html",
          year: "2025–2026 年度官方文件",
          status: "confirmed",
        },
        {
          name: "TOK 官方整合報告專區（光阻與電子材料）",
          url: "https://www.tok.co.jp/ir/library/annual.html",
          year: "2025 年度整合報告",
          status: "confirmed",
        },
        {
          name: "Advantest 官方投資人專區（半導體測試設備）",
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
      tagline: "全球記憶體（DRAM、NAND、HBM）的核心製造基地",
      chainStages: ["中游：IDM、晶圓製造", "下游：記憶體"],
      labelOffset: { dx: -8, dy: -22 },
      keySummary: "供應全球主要的電腦、手機記憶體，以及 AI 晶片最需要的高頻寬記憶體（HBM）。",
      overview: {
        status: "confirmed",
        text: "韓國是全球最重要的記憶體製造基地。無論是手機與電腦裡的 DRAM、儲存資料的 NAND，還是近年 AI 伺服器搶著要的高頻寬記憶體（HBM），都高度仰賴韓國企業大量生產。",
      },
      positioning: {
        status: "confirmed",
        summary: "全球記憶體製造重鎮，並兼具大型整合製造（IDM）與晶圓代工業務。",
        highlights: [
          "高頻寬記憶體（HBM）：SK hynix 與 Samsung 供應 AI 加速器必備的高速記憶體，解決資料傳輸瓶頸。",
          "跨足邏輯製造：Samsung 除了記憶體之外，也同時進行系統晶片設計與先進晶圓代工。",
        ],
      },
      companies: [
        {
          name: "Samsung Electronics",
          country: "韓國",
          business: "同時涵蓋 DRAM／NAND／HBM 記憶體、系統晶片設計與晶圓代工製造的大型整合企業。",
          chainRole: "中游／下游：IDM、晶圓製造與記憶體",
          status: "confirmed",
        },
        {
          name: "SK hynix",
          country: "韓國",
          business: "專注研發與大量製造 DRAM、NAND 與 AI 伺服器專用的高頻寬記憶體（HBM）。",
          chainRole: "下游（研究分類）：記憶體供應商",
          status: "confirmed",
        },
      ],
      cooperationSummary: {
        status: "confirmed",
        text: "SK hynix 官方於 2026 年宣布與美國 NVIDIA 建立多年期技術與供應合作，從 HBM3／HBM3E 一路合作開發新一代 HBM4，讓 AI 運算晶片發揮最大效能。",
        relationIds: ["us-kr-hbm"],
      },
      advantages: {
        status: "inferred",
        points: [
          "【已確認事實】SK hynix 率先供應 HBM3 給 NVIDIA AI 晶片，並持續推動新世代 HBM 研發；Samsung 亦為全球記憶體主力大廠。",
          "【合理推論】記憶體製造需要龐大資金建廠與長期良率累積，韓國雙雄靠大規模產能與堆疊技術建立領先優勢。",
          "【待查證】每季記憶體市占率會隨出貨時間波動，本研究不固定寫死單一季度數字。",
        ],
      },
      sources: [
        {
          name: "Samsung Semiconductor 官方網站（記憶體與代工業務）",
          url: "https://semiconductor.samsung.com/",
          year: "2025–2026 年度官方網站",
          status: "confirmed",
        },
        {
          name: "SK hynix 官方新聞室（與 NVIDIA 之 HBM 供應與合作公告）",
          url: "https://news.skhynix.com/",
          year: "2026 年官方新聞公告",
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
      tagline: "全球專業晶圓代工與封裝測試的核心樞紐",
      chainStages: ["中游：IC 設計、晶圓代工", "下游：封裝測試"],
      labelOffset: { dx: -24, dy: 22 },
      keySummary: "靠「純晶圓代工」模式與完整科學園區聚落，成為全球先進晶片製造與封測中心。",
      overview: {
        status: "confirmed",
        text: "臺灣擁有全球最完整的半導體分工聚落。從中游的晶片設計、專門幫客戶製造的「純晶圓代工」，到最後保護並檢驗晶片的「封裝測試」，都能在島內高效率完成。",
      },
      positioning: {
        status: "confirmed",
        summary: "全球先進晶圓代工與封裝測試中心，並具備國際級的手機與連網 IC 設計實力。",
        highlights: [
          "專業晶圓代工（Foundry）：TSMC 只幫客戶製造晶片、不推出自有品牌晶片，讓全球設計公司放心把機密藍圖交給台積電量產。",
          "封裝與測試（OSAT）：ASE（日月光）是全球最大封測廠，負責把晶圓切割、封裝保護並測試品質。",
          "IC 設計（Fabless）：MediaTek（聯發科）是臺灣最大 IC 設計公司，專攻手機晶片與無線通訊晶片。",
        ],
      },
      companies: [
        {
          name: "TSMC（台積電）",
          country: "臺灣",
          business: "全球最大專業晶圓代工廠，專門替全球客戶生產先進製程晶片，並提供先進封裝技術。",
          chainRole: "中游：專業晶圓代工（Foundry）",
          status: "confirmed",
        },
        {
          name: "MediaTek（聯發科）",
          country: "臺灣",
          business: "設計智慧型手機晶片、無線網路與智慧裝置晶片，再委託晶圓代工廠製造。",
          chainRole: "中游：IC 設計（Fabless 無晶圓廠）",
          status: "confirmed",
        },
        {
          name: "ASE（日月光）",
          country: "臺灣",
          business: "全球領先的半導體封裝與測試服務商，負責晶片出貨前的封裝保護與功能檢測。",
          chainRole: "下游：封裝測試服務（OSAT）",
          status: "confirmed",
        },
      ],
      cooperationSummary: {
        status: "confirmed",
        text: "臺灣是全球供應鏈的交會點：向上向荷蘭 ASML 採購微影設備來建置先進產線，向下幫美國 NVIDIA 等設計公司把晶片製造出來。",
        relationIds: ["us-tw-foundry", "nl-tw-lithography"],
      },
      advantages: {
        status: "inferred",
        points: [
          "【已確認事實】臺灣內部聚集了設計（聯發科）、代工（台積電）與封測（日月光）完整生態，協作速度極快。",
          "【合理推論】純代工模式不與客戶競爭，加上科學園區高效率與工程人才集中，讓台積電能匯聚全球訂單、持續領先先進製程。",
          "【合理推論】但也因為先進產能高度集中於臺灣，國際客戶同時將地理集中度視為需要管理的風險。",
        ],
      },
      sources: [
        {
          name: "TSMC 台積電投資人關係網站（年報與純晶圓代工介紹）",
          url: "https://investor.tsmc.com/english",
          year: "2025 年度官方年報",
          status: "confirmed",
        },
        {
          name: "MediaTek 聯發科投資人關係網站（IC 設計業務年報）",
          url: "https://corp.mediatek.com/investor-relations",
          year: "2025 年度官方年報",
          status: "confirmed",
        },
        {
          name: "ASE 日月光投控官方網站（封裝與測試服務介紹）",
          url: "https://www.aseglobal.com/",
          year: "2025 年度官方年報",
          status: "confirmed",
        },
      ],
    },
  },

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
      keySummary: "美國專注設計晶片架構（Fabless），交由臺灣專業晶圓代工（Foundry）與先進封裝量產。",
      color: "#0284c7",
      arcOffset: { dx: 0, dy: 96 },
      description:
        "NVIDIA 專注於設計 GPU 與 AI 晶片，自己不蓋晶圓廠，而是把設計好的電路交給臺灣的台積電（TSMC）進行先進製程晶圓代工與先進封裝。",
      importance:
        "這段關係是「設計」與「製造」跨海分工的最佳例子：NVIDIA 能專心把資源投在晶片設計與軟體生態；台積電則匯聚全球訂單，分攤動輒數百億美元的建廠與研發費用，雙方高度互補。",
      status: "confirmed",
      sources: [
        {
          name: "NVIDIA 投資人關係與官方年報（揭露對外部晶圓代工與先進封裝之依賴）",
          url: "https://investor.nvidia.com/",
          year: "2025–2026 年度官方文件",
          status: "confirmed",
        },
        {
          name: "TSMC 投資人關係網站（專業晶圓代工服務說明）",
          url: "https://investor.tsmc.com/english",
          year: "2025 年度官方年報",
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
      color: "#6d28d9",
      arcOffset: { dx: -2, dy: -42 },
      description:
        "德國蔡司（Carl Zeiss SMT）為荷蘭 ASML 的極紫外光（EUV）微影設備製造極高精度的核心光學系統與特製反射鏡。雙方官網都將這段長期合作稱為「兩家公司、共同事業」。",
      importance:
        "極紫外光很容易被一般玻璃吸收，必須靠蔡司特製的超平整反射鏡才能精準曝光。這說明即便是單一台製造機器，背後也需要德荷兩國跨界合作，沒有一個國家能單獨完成。",
      status: "confirmed",
      sources: [
        {
          name: "ZEISS SMT 官方網站（EUV 光學與 ASML 夥伴關係）",
          url: "https://www.zeiss.com/semiconductor-manufacturing-technology/home.html",
          year: "2025–2026 年度官方網站",
          status: "confirmed",
        },
        {
          name: "ASML 官方年報專區（創新生態系與共同開發模式）",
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
      keySummary: "AI 運算晶片必須搭配韓國的 HBM 高頻寬記憶體，才能突破資料傳輸速度瓶頸。",
      color: "#be123c",
      arcOffset: { dx: 0, dy: -92 },
      description:
        "韓國 SK hynix 長期供應高頻寬記憶體（HBM）給 NVIDIA 的 AI 運算晶片使用，並於 2026 年與 NVIDIA 建立多年期合作，共同開發下一代 HBM4 記憶體規格。",
      importance:
        "AI 運算需要極快的資料讀取速度，光有強大的運算晶片還不夠，必須靠韓國的高頻寬記憶體把資料快速送進去。這條雙向連線代表美韓兩國在 AI 硬體規格上的緊密配合。",
      status: "confirmed",
      sources: [
        {
          name: "SK hynix 官方新聞室（與 NVIDIA 之 HBM 供應與多年期技術合作公告）",
          url: "https://news.skhynix.com/",
          year: "2026 年官方新聞公告",
          status: "confirmed",
        },
        {
          name: "NVIDIA 投資人關係網站（資料中心 AI 系統架構說明）",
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
      keySummary: "臺灣先進製程量產高度依賴荷蘭微影設備，展現「歐洲設備 → 臺灣製造」的跨洲合作。",
      color: "#0f766e",
      arcOffset: { dx: 18, dy: -66 },
      description:
        "荷蘭 ASML 提供晶圓製造所需的微影設備給臺灣晶圓製造業者，並在臺灣設有大型工程支援團隊。雖然 ASML 年報因保密原則不直接點名個別客戶，但明確指出臺灣是其重要的區域銷售與服務重心。",
      importance:
        "沒有荷蘭的微影設備，臺灣就無法把電路微縮到奈米等級；沒有臺灣的大量產能與良率經驗，這些昂貴機器也無法發揮最大價值，兩地形成了緊密的跨洲相互依賴。",
      status: "confirmed",
      sources: [
        {
          name: "ASML 官方年報專區（揭露臺灣區域銷售與現場工程支援）",
          url: "https://www.asml.com/en/investors/annual-report",
          year: "2025 年度官方年報",
          status: "confirmed",
        },
        {
          name: "TSMC 投資人關係網站（年報揭露對關鍵微影設備供應商之依賴）",
          url: "https://investor.tsmc.com/english",
          year: "2025 年度官方年報",
          status: "confirmed",
        },
      ],
    },
  ],

  /* 產業鏈參考架構（供頂部「產業鏈架構」分頁使用） */
  supplyChainTiers: [
    {
      id: "upstream",
      stage: "上游",
      english: "Upstream",
      subtitle: "研發工具、精密機台與關鍵原料",
      accentColor: "#0f766e",
      items: [
        {
          name: "EDA 軟體",
          desc: "協助工程師繪製與驗證數十億顆電晶體電路的設計自動化軟體。",
        },
        {
          name: "半導體製造設備",
          desc: "微影、塗佈顯影、蝕刻、測試等精密機台（如 ASML、Applied Materials、Tokyo Electron、Advantest 及光學系統供應商 Carl Zeiss SMT）。",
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
      accentColor: "#0284c7",
      items: [
        {
          name: "IC 設計（Fabless）",
          desc: "專注設計晶片功能與電路架構，不自行設廠製造（如 NVIDIA、聯發科）。",
        },
        {
          name: "晶圓代工（Foundry）",
          desc: "接受各家 IC 設計公司委託，專門負責高良率晶圓製造（如台積電 TSMC）。",
        },
        {
          name: "IDM（整合元件製造商）",
          desc: "從晶片設計到製造皆由自家整合執行（如 Intel、Samsung、Infineon、NXP）。",
        },
      ],
      relatedCountries: ["us", "tw", "kr", "de", "nl"],
    },
    {
      id: "downstream",
      stage: "下游",
      english: "Downstream",
      subtitle: "晶片保護、功能驗證與記憶體整合",
      accentColor: "#be123c",
      items: [
        {
          name: "封裝測試（OSAT）",
          desc: "將晶圓切割成單顆晶片、進行保護封裝並測試品質（如日月光 ASE）。",
        },
        {
          name: "記憶體",
          desc: "DRAM、NAND 與 AI 運算核心的高頻寬記憶體 HBM（如 Samsung、SK hynix）。",
        },
      ],
      relatedCountries: ["tw", "kr"],
    },
  ],
};
