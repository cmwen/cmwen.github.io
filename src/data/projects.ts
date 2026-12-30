import { messages } from "@i18n/dict";
import type { Locale } from "@i18n/config";
export interface Project {
  title: string;
  description: string;
  link: string;
  topic: string;
}
export function projects(lang: Locale): Record<string, Project> {
  const t = messages[lang];
  if (lang === "en")
    return {
      FNK0104B: {
        title: "FNK0104B — ESP32-S3 firmware lab",
        description:
          "An AI-assisted project turning a Freenove touchscreen board into useful personal gadgets. Independent display, touch, networking, and audio experiments support a Codex desk monitor for usage and agent activity, with voice controls. The field guide records setup, device verification, and remaining checks.",
        link: "https://cmwen.dev/FNK0104B/",
        topic: "embedded",
      },
      "learn-japanese": {
        title: t.portfolio.projects.japaneseLearningSuffix,
        description: t.portfolio.projects.japaneseDescription,
        link: "https://cmwen.github.io/learn-japanese/",
        topic: "pwa",
      },
      "text-editor-pwa": {
        title: t.portfolio.projects.textEditorSuffix,
        description: t.portfolio.projects.textEditorDescription,
        link: "https://cmwen.github.io/text-editor-pwa/",
        topic: "pwa",
      },
      "project-initiator": {
        title: "project-initiator — repository bootstrapper",
        description:
          "A small utility and set of templates to quickly scaffold new projects with sensible defaults (TS, linting, CI, and basic project structure).",
        link: "https://github.com/cmwen/project-initiator",
        topic: "pwa",
      },
      "podcast-pwa": {
        title: t.portfolio.projects.podcastWipSuffix,
        description: t.portfolio.projects.podcastDescription,
        link: "https://cmwen.github.io/podcast-pwa/",
        topic: "pwa",
      },
      "home-energy-simulator": {
        title: "Home Energy Simulator",
        description:
          "An interactive educational tool for learning about and simulating residential electrical systems. Includes system design, load calculations, scenarios, educational protocols, and energy efficiency strategies with shareable configurations.",
        link: "https://cmwen.github.io/home-energy-simulator/",
        topic: "pwa",
      },
      "novated-lease-calculator": {
        title: "Novated Lease Calculator",
        description:
          "A comprehensive Progressive Web App for learning about and calculating novated leases in Australia. Features interactive calculations, tax savings estimates, official resource links, and strong educational disclaimers with dark/light theme support.",
        link: "https://cmwen.github.io/novated-lease-calculator/",
        topic: "pwa",
      },
      "FNK0104B-summary": {
        title: "FNK0104B",
        description: t.portfolio.projects.fnk0104bDescription,
        link: "https://cmwen.dev/FNK0104B/",
        topic: "embedded",
      },
      "github-dashboard": {
        title: "GitHub Dashboard",
        description:
          "A static GitHub dashboard PWA for project control, with mock data for GitHub Pages deployments and optional live GitHub API access through Octokit when a token is available.",
        link: "https://cmwen.github.io/github-dashboard/",
        topic: "web",
      },
      "ai-portfolio": {
        title: "AI Portfolio",
        description:
          "A media-first side portfolio for AI-generated works, experiments, and progress records, with typed content metadata and static GitHub Pages delivery.",
        link: "https://cmwen.github.io/ai-portfolio/",
        topic: "web",
      },
      locallink: {
        title: "LocalLink",
        description:
          "A local-first orchestration dashboard and MCP server for a single developer workstation, helping local tools and AI agents inspect config, allocate ports, and trigger lifecycle actions.",
        link: "https://cmwen.github.io/locallink/",
        topic: "web",
      },
      "todo-app": {
        title: t.portfolio.projects.todoMultimode,
        description: t.portfolio.projects.todoDescription,
        link: "https://www.npmjs.com/package/@cmwen/todo-app",
        topic: "cli",
      },
      "sdlc-agents": {
        title: "@cmwen/sdlc-agents — Agentic SDLC Framework",
        description:
          "A lightweight, role-based Agentic SDLC framework where specialized AI agents collaborate to deliver software with strong traceability and human oversight. Includes seven specialized agents: Research, Vision, Product, Design, Execution, QA, and Governance.",
        link: "https://www.npmjs.com/package/@cmwen/sdlc-agents",
        topic: "cli",
      },
      "min-kb-mcp": {
        title: t.portfolio.projects.minKbSuffix,
        description: t.portfolio.projects.minKbDescription,
        link: "https://www.npmjs.com/package/@cmwen/min-kb-mcp",
        topic: "mcp",
      },
      "min-n8n-mcp": {
        title: t.portfolio.projects.minN8nSuffix,
        description: t.portfolio.projects.minN8nDescription,
        link: "https://www.npmjs.com/package/@cmwen/min-n8n-mcp",
        topic: "mcp",
      },
      "own-browse": {
        title: t.portfolio.projects.ownBrowseTitle,
        description: t.portfolio.projects.ownBrowseDescription,
        link: "https://github.com/cmwen/own-browse",
        topic: "extensions",
      },
      "min-webview-browser": {
        title: "min WebView Browser",
        description:
          "An experimental native macOS browser shell that strips back conventional browser chrome and keeps Spaces, tab groups, pinned pages, follow-ups, and LLM workspaces in a persistent side panel.",
        link: "https://github.com/cmwen/min-webview-browser",
        topic: "desktop",
      },
      "private-chat-hub-tauri": {
        title: t.portfolio.projects.privateChatHubDesktopTitle,
        description: t.portfolio.projects.privateChatHubDesktopDescription,
        link: "https://github.com/cmwen/private-chat-hub-tauri",
        topic: "desktop",
      },
      "quick-log-app": {
        title: t.portfolio.projects.quickLogTitle,
        description: t.portfolio.projects.quickLogDescription,
        link: "https://cmwen.github.io/quick-log-app/",
        topic: "android",
      },
      "prompt-loop-app": {
        title: t.portfolio.projects.promptLoopTitle,
        description: t.portfolio.projects.promptLoopDescription,
        link: "https://cmwen.github.io/prompt-loop-app/",
        topic: "android",
      },
      "read-forge-app": {
        title: t.portfolio.projects.readForgeTitle,
        description: t.portfolio.projects.readForgeDescription,
        link: "https://cmwen.github.io/read-forge-app/",
        topic: "android",
      },
      "stash-it-app": {
        title: "Stash It — Local-first save-it-later for Android",
        description:
          "A privacy-first, local-first Android app for saving articles and reading them offline. Features a clean reader view, tagging, full-text search, archives, favorites, and export to JSON.",
        link: "https://cmwen.github.io/stash-it-app/",
        topic: "android",
      },
      "private-chat-hub": {
        title: "Private Chat Hub — Universal AI Chat Platform",
        description:
          "A universal Android chat application supporting the full spectrum of AI models: on-device models for privacy (LiteRT), self-hosted Ollama for control, and cloud APIs (OpenAI, Anthropic, Google AI) for convenience. Features offline capability, web search with source references, conversation management, project workspaces, vision support, and smart fallbacks.",
        link: "https://github.com/cmwen/private-chat-hub",
        topic: "android",
      },
      "gamify-tax-deduction": {
        title: t.portfolio.projects.gamifyTaxTitle,
        description: t.portfolio.projects.gamifyTaxDescription,
        link: "https://github.com/cmwen/gamify-tax-deduction",
        topic: "android",
      },
      "every-pay-app": {
        title: t.portfolio.projects.everyPayAppTitle,
        description: t.portfolio.projects.everyPayAppDescription,
        link: "https://github.com/cmwen/every-pay-app",
        topic: "android",
      },
    };
  return {
    FNK0104B: {
      title: "FNK0104B — ESP32-S3 韌體實驗專案",
      description:
        "透過 AI 協作，把 Freenove 觸控開發板做成自己用得上的小工具。從顯示、觸控、網路與音訊的獨立實驗，逐步組合出呈現用量和 agent 活動、支援語音控制的 Codex 桌上儀表板。專案指南記錄設定方式、實機驗證結果與待確認項目。",
      link: "https://cmwen.dev/FNK0104B/",
      topic: "embedded",
    },
    "learn-japanese": {
      title: "日語學習 (Kanji-Go)",
      description:
        "一個用於學習基礎日語（平假名、片假名和必備詞彙）的漸進式網頁應用， 具有離線優先體驗和卡片學習功能。",
      link: "https://cmwen.github.io/learn-japanese/",
      topic: "pwa",
    },
    "text-editor-pwa": {
      title: "文字編輯器 PWA",
      description:
        "一個輕量級、支援離線的文字編輯器漸進式網頁應用，具有自動儲存、深色模式和本地儲存功能。適合快速筆記和草稿，無需雲端依賴。",
      link: "https://cmwen.github.io/text-editor-pwa/",
      topic: "pwa",
    },
    "project-initiator": {
      title: "project-initiator — 專案啟動範本",
      description:
        "一組輕量範本與工具，可快速建立新專案的基本結構，包含 TypeScript 設定、Lint/格式化和 CI 範例。",
      link: "https://github.com/cmwen/project-initiator",
      topic: "pwa",
    },
    "podcast-pwa": {
      title: "Podcast 播放器應用（開發中）",
      description:
        "一個輕量級可安裝的 PWA，用於透過 RSS 訂閱播客、 管理播放清單和離線收聽。",
      link: "https://cmwen.github.io/podcast-pwa/",
      topic: "pwa",
    },
    "home-energy-simulator": {
      title: "Home Energy Simulator（家庭能源模擬器）",
      description:
        "一個互動式教育工具，用於學習和模擬住宅電氣系統。包含系統設計、負載計算、場景模擬、教育協議和能源效率策略，支援可分享的配置設定。",
      link: "https://cmwen.github.io/home-energy-simulator/",
      topic: "pwa",
    },
    "novated-lease-calculator": {
      title: "Novated Lease Calculator（澳洲融資租賃計算器）",
      description:
        "一個綜合性的漸進式網頁應用，用於了解和計算澳洲融資租賃。功能包括互動式計算、稅務儲蓄估算、官方資源連結，以及強有力的教育免責聲明，支援深色/淺色主題。",
      link: "https://cmwen.github.io/novated-lease-calculator/",
      topic: "pwa",
    },
    "github-dashboard": {
      title: "GitHub Dashboard",
      description:
        "一個用於專案控管的靜態 GitHub 儀表板 PWA，支援 GitHub Pages 部署的 mock data，也可在提供 token 時透過 Octokit 存取即時 GitHub API。",
      link: "https://cmwen.github.io/github-dashboard/",
      topic: "web",
    },
    "ai-portfolio": {
      title: "AI Portfolio",
      description:
        "一個以媒體為核心的 AI 作品與實驗側邊作品集，記錄 AI 生成內容、實驗和進度，搭配型別化內容 metadata 與靜態 GitHub Pages 部署。",
      link: "https://cmwen.github.io/ai-portfolio/",
      topic: "web",
    },
    locallink: {
      title: "LocalLink",
      description:
        "一個本地優先的工作站編排儀表板與 MCP 伺服器，讓本地工具與 AI 代理程式可以檢查設定、分配連接埠，並觸發服務生命週期動作。",
      link: "https://cmwen.github.io/locallink/",
      topic: "web",
    },
    "todo-app": {
      title: "@cmwen/todo-app — 多模式待辦事項應用",
      description:
        "一個全面的待辦事項 CLI 應用，具有三種模式：傳統命令列介面、 具備即時更新的現代網頁 UI，以及用於 AI 代理程式整合的 MCP 伺服器。 單一執行檔編排多種介面。",
      link: "https://www.npmjs.com/package/@cmwen/todo-app",
      topic: "cli",
    },
    "sdlc-agents": {
      title: "@cmwen/sdlc-agents — 敏捷式 SDLC 代理程式",
      description:
        "一個輕量級、角色導向的敏捷式軟體開發生命週期工具，通過多個專門的 AI 代理程式協作， 提供強大的可追溯性和人工監督。包含七個專業代理程式：研究、視野、產品、設計、執行、品保和治理。",
      link: "https://www.npmjs.com/package/@cmwen/sdlc-agents",
      topic: "cli",
    },
    "min-kb-mcp": {
      title: "@cmwen/min-kb-mcp — 極簡知識庫 MCP",
      description:
        "一個基於檔案的極簡知識庫伺服器，透過模型上下文協定為 AI 代理程式提供服務。 使用 Markdown 檔案和 WASM SQLite 索引，可選 FTS5。",
      link: "https://www.npmjs.com/package/@cmwen/min-kb-mcp",
      topic: "mcp",
    },
    "min-n8n-mcp": {
      title: "@cmwen/min-n8n-mcp — n8n MCP 伺服器",
      description:
        "一個基於 TypeScript 的 MCP 伺服器，將 n8n 工作流程管理作為工具 提供給 AI 代理程式。提供 STDIO 和 HTTP 模式，具備強健的錯誤處理和型別結構描述。",
      link: "https://www.npmjs.com/package/@cmwen/min-n8n-mcp",
      topic: "mcp",
    },
    "own-browse": {
      title: "Own-Browse — 注重隱私的瀏覽器擴充功能",
      description:
        "一個瀏覽器擴充功能，透過注重隱私的功能和可自訂快捷鍵來增強您的瀏覽體驗。使用現代 Web 擴充 API 建構，支援跨瀏覽器相容性。",
      link: "https://github.com/cmwen/own-browse",
      topic: "extensions",
    },
    "min-webview-browser": {
      title: "min WebView Browser",
      description:
        "一個實驗性的原生 macOS 瀏覽器外殼，移除傳統瀏覽器外框，並將 Spaces、分頁群組、固定頁面捷徑、follow-ups 與 LLM 工作區集中在持久側邊欄。",
      link: "https://github.com/cmwen/min-webview-browser",
      topic: "desktop",
    },
    "private-chat-hub-tauri": {
      title: t.portfolio.projects.privateChatHubDesktopTitle,
      description: t.portfolio.projects.privateChatHubDesktopDescription,
      link: "https://github.com/cmwen/private-chat-hub-tauri",
      topic: "desktop",
    },
    "quick-log-app": {
      title: "Quick Log — 標籤優先的快速記錄（Android）",
      description:
        "一個僅支援 Android 的標籤優先快速記錄應用，可選擇啟用定位追蹤。使用 Flutter 建構，強調快速捕捉與裝置端資料儲存。",
      link: "https://cmwen.github.io/quick-log-app/",
      topic: "android",
    },
    "prompt-loop-app": {
      title: "Prompt Loop — AI 輔助刻意練習循環（Android）",
      description:
        "以 Flutter 打造的 Android 刻意練習應用：結構化練習、進度追蹤，以及 BYOK（自帶金鑰）流程，搭配你偏好的 LLM 取得回饋。",
      link: "https://cmwen.github.io/prompt-loop-app/",
      topic: "android",
    },
    "read-forge-app": {
      title: "ReadForge — 本地優先 AI 書籍生成與閱讀器（Android）",
      description:
        "一個本地優先的書籍生成與閱讀應用，支援多語系介面、可自訂寫作偏好，以及舒適的閱讀器體驗；資料完全由你掌控。",
      link: "https://cmwen.github.io/read-forge-app/",
      topic: "android",
    },
    "private-chat-hub": {
      title: "Private Chat Hub — 通用 AI 聊天平台",
      description:
        "一個通用的 Android 聊天應用，支援 AI 模型的完整系列：本地裝置模型（隱私優先），自託管 Ollama（控制力），以及雲端 API（OpenAI、Anthropic、Google AI，方便度）。功能包括離線功能、網頁搜尋並顯示參考來源、對話管理、專案工作區、視覺支援，以及智能備用方案。",
      link: "https://github.com/cmwen/private-chat-hub",
      topic: "android",
    },
    "gamify-tax-deduction": {
      title: "Gamify Tax Deduction — 遊戲化收據追蹤器",
      description:
        "一個 Android 應用程式，透過遊戲化設計鼓勵使用者保留收據以進行稅務扣除。透過遊戲機制和獎勵系統，讓稅務文件記錄變得有趣。",
      link: "https://github.com/cmwen/gamify-tax-deduction",
      topic: "android",
    },
    "every-pay-app": {
      title: t.portfolio.projects.everyPayAppTitle,
      description: t.portfolio.projects.everyPayAppDescription,
      link: "https://github.com/cmwen/every-pay-app",
      topic: "android",
    },
  };
}
