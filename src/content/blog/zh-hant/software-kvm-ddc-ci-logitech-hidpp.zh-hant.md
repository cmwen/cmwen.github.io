---
title: "不用買 KVM Switch：透過 DDC/CI 與 Logitech HID++ 打造自己的 Software KVM"
description: "透過 AI 重新發掘既有硬體的能力，並重新挑戰幾個月前失敗的工程實驗。"
author: "Min Wen"
pubDatetime: 2026-12-23T08:36:24.345Z
lang: "zh-hant"
draft: false
tags: ["AI","Engineering","macOS","Linux"]
baseSlug: "software-kvm-ddc-ci-logitech-hidpp"
translatedFrom: "software-kvm-ddc-ci-logitech-hidpp"
---

我平常會在 Mac 和 Linux 電腦之間切換，並共用同一台螢幕、鍵盤和滑鼠。透過螢幕上的實體按鈕切換輸入來源，一直讓我覺得很不方便。

於是我問了 AI 一個很簡單的問題：**有沒有辦法透過程式控制我的螢幕？**

沒想到，這個問題最後讓我打造出一套自己的 Software KVM，而且不需要購買額外的硬體。

## 發現 DDC/CI：原來螢幕早就可以透過程式控制

許多螢幕早就支援 DDC/CI（Display Data Channel Command Interface），可以透過 HDMI 或 DisplayPort 控制亮度、對比度、電源狀態與輸入來源。

在 Linux 上，我使用 `ddcutil`；在 Apple Silicon Mac 上，也可以使用 `m1ddc`。

我把 Philips 279P1 的研究結果與切換腳本整理在 GitHub：[philips-279p1-switch](https://github.com/cmwen/philips-279p1-switch)。

例如，切換輸入來源的 VCP 代碼是 0x60：

```bash
ddcutil setvcp 60 0x11
```

實際的輸入來源代碼依螢幕而異。在支援 DDC/CI 的影像連線上，不需要額外的 USB 連線。

這個功能一直都存在，只是我以前不知道而已。

## 那鍵盤和滑鼠呢？

我使用的是兩個已經推出很多年的裝置：Logitech K380 鍵盤與 M720 Triathlon 滑鼠。兩者都支援多裝置配對。

既然它們本來就具備切換主機的能力，有沒有辦法透過程式取代實體切換按鈕？

答案是可以的。Logitech HID++ 在標準 HID 通訊的基礎上，提供更多裝置專屬的功能，包括在支援的裝置上切換已配對的主機。我也實際確認手上的兩個裝置都可以透過程式切換。

## 使用 Swift 實作 macOS 原生整合

在 AI Coding Agent 的協助下，我已經完成 macOS 端的 Software KVM 整合，並將程式碼 commit 到 Git repository。

目前的實作包含：

- 平行切換螢幕、K380 鍵盤與 M720 滑鼠。
- 使用原生 Swift 實作 HID++ Helper。
- 不需要 Node.js，也不依賴 Logitech Options+。
- 相容於原本設定好的 Apple Shortcuts。
- 在 README 中記錄安裝方式、系統權限、問題排除與實際驗證結果。

```text
Apple Shortcuts / Script
         |
         +-- DDC/CI -----> Monitor
         +-- HID++ ------> K380 keyboard
         +-- HID++ ------> M720 mouse
```

與傳統 Hardware KVM 不同，這套軟體不負責轉送影像或 USB 訊號。螢幕依然連接兩台電腦，鍵盤與滑鼠也維持原本的配對設定。軟體只是協調各個裝置本身的切換能力。

當然，這種方式有硬體限制。不是每一台螢幕都支援 DDC/CI 輸入切換，也不是每一個多裝置周邊都能透過程式切換主機。上面的 GitHub 專案記錄的是螢幕相關研究，而新的 macOS 整合則進一步涵蓋鍵盤與滑鼠。

## 幾個月前做不到的事情，現在竟然可以了

有趣的是，這其實不是我第一次嘗試透過程式切換 Logitech 的鍵盤和滑鼠。

幾個月前，我就曾經請 AI 幫我實作類似的功能。印象中，當時使用的應該是 GPT-5.4。

然而，當時的 AI 一直無法搞清楚 Logitech HID++ 的通訊協定，也無法產生真正可以運作的實作。嘗試了一段時間之後，我就放棄了這個想法。

沒想到，才過了短短幾個月，這次使用 GPT-6.3 Astra 重新挑戰同樣的問題，AI 竟然直接寫出了原生 Swift 程式碼，成功透過 HID++ 控制我的 K380 鍵盤和 M720 滑鼠。

我的硬體沒有升級，通訊協定沒有改變，甚至連想解決的問題都一模一樣。

**真正改變的是 AI 的能力。**

比起閱讀模型的 benchmark 或新版本的發布公告，這種親眼看到原本無法解決的問題被解決的經驗，更讓我印象深刻。這是我個人的工程實作經驗，而不是一個控制變因的模型比較實驗，但仍然令人驚豔。

## AI 正在改變什麼事情值得我們動手做

過去，為了這麼小的一個問題，去研究硬體通訊協定、原生 HID API 與系統權限，所需要投入的時間，可能遠遠超過它所帶來的價值。

但現在，AI 正在改變這個成本結構。我們可以探索不熟悉的技術、進行實驗，打造高度個人化的工具，即使它只服務一個人。

這也讓我開始思考，未來的軟體工程師是否應該保留一份曾經失敗、暫時擱置，或被認為不可行的想法清單？

每當新一代 AI 模型出現時，就重新挑戰其中一些問題。

在 AI 能力快速演進的時代，我們對一個想法是否可行的判斷，可能只有幾個月的有效期限。

我的 Software KVM 專案，起點只是一個不好按的螢幕按鈕。最後卻變成了兩種硬體通訊協定、一個原生 Swift Helper，以及一個可以切換整套桌面設備的快捷指令。

有時候，創新不一定需要新的技術。它可能只是用新的方式重新組合早就存在的東西，或是用新的能力重新解決舊的問題。
