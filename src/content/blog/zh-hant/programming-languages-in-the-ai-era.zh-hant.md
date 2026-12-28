---
title: "AI 時代的程式語言：從 Human Readability 到 Agent Enablement"
description: "從 Blood 與 Rattle 探討 AI-native 程式語言的設計目標、回饋迴路、驗證與未來 Software Factory。"
author: "Min Wen"
pubDatetime: 2026-12-28T00:01:49.711Z
lang: "zh-hant"
draft: false
tags: ["AI","Software Engineering","Programming Languages","AI Agents"]
baseSlug: "programming-languages-in-the-ai-era"
featured: true
translatedFrom: "programming-languages-in-the-ai-era"
---

*當程式語言的主要使用者不再是人類，我們是否需要重新思考程式語言的設計？*

過去幾十年，程式語言主要是為人類所設計的。

我們討論語法、可讀性、可維護性、抽象化、開發者體驗，以及一位新加入團隊的工程師，能不能快速理解既有的程式碼。

當人類負責撰寫與維護軟體時，這些都是非常合理的設計考量。

然而，隨著 AI Coding Agent 的能力不斷提升，我開始思考，我們是否需要從根本上重新定義程式語言的設計目標？

最近 Anomaly 推出的 Blood，以及 Anthropic 推出的 Rattle，讓這個問題變得特別有意思。

或許，下一代程式語言的重點並不是設計更好的語法，而是如何讓 AI 發揮更大的能力。

**The goal is not a new syntax. The goal is to enable AI.**

## 程式語言有不同的使用者與設計目的

一直以來，就沒有所謂適合所有情境的最佳程式語言。

Python 重視易用性與開發效率，Rust 強調記憶體安全與執行效能，SQL 提供宣告式的資料操作方式，而 Lean、Dafny 等語言與工具則著重於數學推理及形式化驗證（Formal Verification）。

每一種語言都有不同的設計目的與目標使用者。

然而，在過去，程式碼的主要撰寫者與閱讀者通常都是人類。

AI 的出現，帶來了一種全新的使用者。

當 AI Agent 逐漸成為程式碼的主要撰寫者、閱讀者與維護者時，程式語言的設計優先順序也會跟著改變。

人類可讀性仍然有價值，但它不一定需要成為軟體系統每一個層級最重要的設計考量。

相反地，我們可能會更加重視：

- 機器可理解的程式語意。
- 明確且低歧義的合約與限制條件。
- 快速的增量編譯。
- 結構化且可直接採取行動的診斷資訊。
- 自動化驗證。
- 可預測的執行效能。
- 更有效率的 Context 使用。
- 安全的程式修改與元件組合。

我們需要思考的問題，將從：

> 如何讓人類更容易使用這個程式語言？

轉變為：

> 如何讓 AI 更有效率地建構可靠的軟體？

## Feedback Loop 才是真正的 Developer Experience

對 AI-native 程式語言而言，最重要的特性之一，可能不是語法，甚至不只是執行效能。

而是回饋迴路（Feedback Loop）的速度與品質。

AI Coding Agent 的運作方式，本質上就是一個不斷迭代的過程：

1. 產生程式實作。
2. 編譯與驗證。
3. 取得錯誤訊息及診斷資訊。
4. 修改程式。
5. 執行測試與效能評估。
6. 持續重複，直到符合驗收條件。

與人類不同，AI Agent 可以持續執行這個過程，甚至嘗試多種不同的實作方式。

然而，每一次迭代都會消耗時間、Token 與運算資源。

假設一個 Agent 需要執行 100 次驗證：

- 每次驗證需要 30 秒，總等待時間就是 50 分鐘。
- 每次驗證只需要 200 毫秒，總等待時間則只有 20 秒。

這個簡化的例子並未計算 AI 推論及其他執行成本，但足以說明 Feedback Latency 的重要性。

對人類而言，編譯速度慢會讓人感到挫折。

對 AI Agent 而言，編譯速度慢可能直接成為軟體生產效率的瓶頸。

因此，Compiler 不應該只是將原始碼轉換成可執行程式的工具。

它也應該是一套獨立的回饋機制，協助 AI Agent 持續朝向正確的解決方案前進。

## Blood：讓 AI 更有效率地建構軟體

由 OpenCode 背後團隊推出的 Blood，就是一個值得關注的例子。

Blood 在程式語言及工具鏈中整合了許多能力：

- 快速增量編譯與檢查。
- 基於 Ownership 的記憶體管理。
- Typed Effects。
- 內建 Property-based Testing。
- Model Checking。
- Native Execution 與 WebAssembly 支援。
- 整合式開發工具鏈。

個別來看，這些概念有許多並不是全新的技術。

真正有意思的是，它如何將這些能力整合在一起。

例如，Typed Effects 讓函式可以明確宣告自己需要哪些系統能力，使 Compiler 與 AI Agent 都能更清楚地掌握一段程式可能產生哪些副作用。

內建的測試與 Model Checking，則提供更多找出錯誤實作的方式。

快速增量檢查，也大幅降低了反覆嘗試的成本。

從 AI-native 的角度來看，這些特性共同建立了一個讓 Agent 可以更有效率地產生、驗證、修改及最佳化軟體的環境。

Blood 目前仍處於早期開發階段，其效能數據也需要更多獨立驗證。但它的設計方向，提供了通用型 Agent-driven Software Development 的另一種可能性。

[Blood — GitHub](https://github.com/anomalyco/blood)

## Rattle：讓我們能夠信任 AI 產生的軟體

Anthropic 推出的 Rattle，則探索了這個問題的另一個面向。

與其將重點放在一般應用程式的開發效率，Rattle 更強調形式化驗證。

透過搭配 Proof Assistant AnTT，它探索如何利用數學證明及經過驗證的編譯流程，為軟體行為提供更強的正確性保證。

Formal Verification 本身並不是新技術。

過去最大的挑戰，其實是成本。

撰寫一個數學證明，可能比撰寫程式實作本身還需要更多時間、專業知識與人力。

但 AI 有機會改變這個成本結構。

如果 AI Agent 可以同時產生程式實作、形式化規格與數學證明，那麼過去因為成本太高而無法採用的驗證方式，未來可能變得更加可行。

Rattle 目前仍然是一個實驗性的研究專案，在驗證範圍與需要信任的系統元件方面，也還存在重要限制。

但它所代表的方向非常值得關注。

Blood 探索的是如何讓 AI 更有效率地建構軟體。

Rattle 探索的則是如何讓我們更有信心地使用 AI 建構出來的軟體。

這是兩個不同的設計目標，也不一定需要由同一種程式語言來解決。

## Specification 也會由 AI 撰寫

目前對 AI-driven Software Development 的一種常見想像是：

人類負責撰寫 Specification，AI 負責產生 Implementation。

但我認為，未來的實際情況可能不太一樣。

人類或許會提供最初的意圖、商業目標、限制條件與偏好，但詳細的 Specification 很可能也會由 AI 產生。

不只是 Specification，還包括：

- 系統架構設計。
- Implementation Contracts。
- 測試案例。
- 形式化規格。
- 數學證明。
- 效能 Benchmark。
- 技術文件。

人類可能會審查及核准這些產出，但不一定是它們的撰寫者。

這也帶來了一個新的問題。

假設 AI 產生了一份 Specification、一套 Implementation，以及證明 Implementation 符合 Specification 的數學證明。

所有驗證都通過了。

但我們如何確認這份 Specification 真的反映了人類原本的意圖？

**一個在數學上完全正確的程式，仍然有可能解決了錯誤的問題。**

Formal Verification 可以處理 Specification 與 Implementation 之間的正確性問題，卻無法自動保證 Specification 本身就是人類真正想要的東西。

因此，我們仍然需要獨立的驗證機制、行為範例、模擬、反例，以及在適當階段進行的人類審查。

## Human Readability 不會消失，而是轉移到不同的層級

我並不認為人類可讀性會變得不重要。

但它可能會從程式實作的細節，逐漸轉移到更高層次的軟體行為描述。

未來，人類主要互動的對象可能是：

- 商業意圖與需求。
- 可互動的 Prototype。
- 系統行為與模擬結果。
- 架構決策。
- 風險評估。
- 驗證證據。
- 驗收條件。

另一方面，AI Agent 則可能直接操作原始碼、Abstract Syntax Tree、形式化規格、相依性圖譜，以及數學證明。

程式語言可能逐漸成為 AI Agent 與確定性驗證系統之間的介面，而不再只是人類與電腦之間的溝通介面。

Maintainability 的定義也會跟著改變。

過去，我們關心的是一位工程師能不能理解所有的程式實作細節。

未來，我們可能更關心 AI Agent 能不能在不違反既有合約、不造成 Regression，也不需要消耗大量 Context 的情況下，安全地修改某個元件。

| 設計考量 | Human-first | Agent-first |
|---|---|---|
| 語法 | 容易閱讀與撰寫 | 明確、低歧義、容易分析 |
| 抽象化 | 降低人類認知負擔 | 降低推理與 Context 成本 |
| 錯誤訊息 | 人類容易理解 | 機器可以直接採取行動 |
| 正確性 | 人工 Review 與測試 | 自動驗證與形式化證明 |
| 可維護性 | 人類容易理解及修改 | Agent 能安全地修改與重新驗證 |
| 文件 | 解釋程式如何運作 | 提供可驗證的合約與語意 |
| 開發效率 | Developer Experience | Agent Feedback Loop |

這並不是可維護性的消失，而是維護者與維護方式的改變。

## 為什麼 AI 公司開始探索自己的程式語言？

我覺得很有意思的是，現在開始探索新程式語言的公司，有些本身就是 AI 公司，或是 AI Coding Agent 的開發團隊。

我不認為它們最大的機會是發明另一種語法。

這些公司處於一個非常特殊的位置。

它們可以直接觀察 AI Agent 如何與既有的程式語言、Compiler、測試框架及開發環境互動。

它們有機會了解：

- AI Agent 在哪些地方容易遇到困難？
- 哪些工具無法提供足夠的回饋？
- 哪些開發流程浪費了大量 Context？
- 哪些驗證過程消耗了太多時間與運算資源？
- 哪些程式語言特性可以讓 AI 更容易產生正確的程式？

這帶來了一個新的機會：共同設計程式語言與 AI Agent。

過去，我們不斷提升 AI Agent 的能力，讓它們更適應原本為人類設計的開發工具。

但我們也可以反過來思考，重新設計開發工具，讓它們更適合 AI Agent。

不同公司可能會追求不同的目標。

有些專注於快速應用程式開發，有些專注於形式化驗證、安全性、效能最佳化，或是分散式系統的可靠性。

我們沒有理由期待一種 AI-native 程式語言就能滿足所有需求。

更可能的情況是，未來會出現一個由不同專用語言與工具鏈組成的生態系，各自針對 Agentic Software Engineering 的不同階段進行最佳化。

## 我們可能需要新的程式語言評估指標

如果 AI 成為程式語言的主要使用者，我們也需要重新思考如何評估一個程式語言。

傳統的 Benchmark 通常著重於執行效能、記憶體使用量、編譯速度及開發者生產力。

但 AI-native 程式語言可能需要更多不同的指標。

| 評估指標 | 衡量內容 |
|---|---|
| Token Efficiency | 完成一個功能需要多少 Context 與推論成本 |
| Feedback Latency | Agent 多快能取得可採取行動的驗證結果 |
| Repairability | Agent 能多有效率地從錯誤中恢復 |
| Context Locality | 修改某個功能需要理解多少其他程式碼 |
| Verification Cost | 建立正確性保證需要多少資源 |
| Parallelizability | 多個 Agent 能否安全地同時開發 |
| Regenerability | 能否重新產生實作而不破壞既有行為 |

其中，我最感興趣的一個指標是：

**Cost per Verified Feature——每個經過驗證的功能所需要的總成本。**

與其衡量 AI Agent 產生了多少行程式碼，我們更應該衡量，交付一個符合驗收條件的功能，總共需要多少時間、Token、運算資源與驗證成本。

對某些應用而言，一個執行效能稍慢，但能大幅提升開發速度及可靠性的語言，可能反而更有價值。

對其他應用而言，更強的數學證明與正確性保證，可能值得付出更高的驗證成本。

一切取決於設計目的。

## 邁向 Agent-native Software Factory

這樣的思考，也影響了我對未來 Software Factory 的想像。

與其要求所有 AI Agent 使用同一種程式語言，Software Factory 或許可以根據不同元件的需求，選擇不同的程式語言與驗證策略。

例如：

- 一般應用程式，優先考慮快速迭代。
- 金融交易引擎，優先考慮經過形式化驗證的不變條件（Invariants）。
- 效能關鍵元件，優先考慮自動化 Benchmark 與最佳化。
- 安全關鍵元件，優先考慮更強的 Capability 與 Side Effect 保證。

Orchestration Layer 則負責協調不同的開發流程，管理 Specification、Contracts、Dependencies、Verification Evidence 與 Performance Constraints。

在這樣的架構中，Implementation 本身可能逐漸成為可以替換，甚至重新產生的產物。

一個軟體系統真正值得長期保存的資產，可能不再只是程式碼，而是它的意圖、合約、不變條件、預期行為，以及長期累積的驗證證據。

## 未來的重點不是語法

過去幾十年，我們設計程式語言，是為了讓人類更有效率地與電腦溝通。

現在，我們有機會重新設計程式語言，讓 AI Agent 更有效率地建構、驗證、最佳化及演進軟體。

Blood 與 Rattle 是這個方向上兩個值得關注的早期探索。

它們有不同的設計目的、不同的優勢，也可能有不同的目標使用者。

它們不需要成為 AI 時代唯一的程式語言。

真正重要的是，它們能不能讓 AI Agent 變得更有能力、更有效率，也更可靠。

或許，AI 時代最重要的程式語言創新，不是新的語法、新的抽象化方式，甚至不只是更快的執行效能。

而是一個更好的 Feedback Loop。

**我們的目標，不是再創造一種讓人類學習的程式語言。**

**而是建立一個讓 AI 能夠有效率地進行軟體工程，同時讓人類能夠信任其產出的環境。**

這才是我所想像的 AI-native Programming Language，以及未來的 Agent-native Programming Ecosystem。
