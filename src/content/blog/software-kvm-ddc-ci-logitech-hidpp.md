---
title: "Building a Software KVM with DDC/CI and Logitech HID++"
description: "Rediscovering existing hardware capabilities and revisiting a failed experiment with a more capable AI coding agent."
author: "Min Wen"
pubDatetime: 2026-12-23T08:36:24.345Z
lang: "en"
draft: false
tags: ["AI","Engineering","macOS","Linux"]
baseSlug: "software-kvm-ddc-ci-logitech-hidpp"
---

I regularly switch between my Mac and Linux machines, sharing a monitor, keyboard and mouse. Switching the monitor using its physical buttons was surprisingly inconvenient. So I asked AI: **Can I control my monitor programmatically?**

That question led me to build a software KVM without buying additional hardware.

## Discovering DDC/CI

Many monitors support DDC/CI (Display Data Channel Command Interface) over HDMI or DisplayPort, allowing computers to control brightness, contrast, power and input selection.

On Linux, I use `ddcutil`. On Apple Silicon Macs, `m1ddc` is another option.

For my Philips 279P1, I documented my findings and switching scripts here: [philips-279p1-switch](https://github.com/cmwen/philips-279p1-switch).

For example, the VCP code for input selection is 0x60:

```bash
ddcutil setvcp 60 0x11
```

The input value depends on the monitor. No separate USB connection is required for DDC/CI over a supported display connection.

The capability was already there. I just didn't know about it.

## What about the keyboard and mouse?

My Logitech K380 keyboard and M720 Triathlon mouse are both relatively old devices that support multiple paired hosts. Could their physical device-switching buttons be replaced by software commands?

Yes. Logitech HID++ extends standard HID communication with device-specific capabilities, including host switching on supported devices. I confirmed that both of my devices can be switched programmatically.

## A native macOS implementation

With an AI coding agent, I implemented and committed the macOS software KVM integration:

- Parallel switching of the monitor, K380 and M720.
- A native Swift HID++ helper, without Node.js or Logitech Options+.
- Compatibility with my existing Apple Shortcuts.
- Updated README documentation covering installation, permissions, troubleshooting and verification findings.

```text
Apple Shortcuts / Script
         |
         +-- DDC/CI -----> Monitor
         +-- HID++ ------> K380 keyboard
         +-- HID++ ------> M720 mouse
```

Unlike a hardware KVM, this approach does not route video or USB signals. The monitor stays connected to both computers, and the peripherals retain their existing pairings. Software coordinates their built-in switching capabilities.

This is hardware-dependent: not every monitor supports DDC/CI input switching, and not every multi-device peripheral exposes programmatic host switching. The monitor-specific repository above documents my display findings; the newer macOS integration goes beyond those findings.

## A few months ago, this didn't work

Interestingly, this was not my first attempt to automate keyboard and mouse switching.

A few months ago, I tried using an AI coding agent, possibly GPT-5.4, to implement it. It couldn't figure out the Logitech protocol well enough to produce a working solution. Eventually, I gave up.

Just a few months later, I revisited the same problem with the model I was using as GPT-6.3 Astra. It wrote native Swift code and got HID++ working.

Same hardware. Same protocol. Same problem.

**What changed was the capability of the AI.**

Seeing a previously unsuccessful project become feasible is much more tangible to me than reading a benchmark or a model release announcement. This is a personal engineering experience, not a controlled comparison between models, but it was impressive nonetheless.

## AI changes what is worth building

Previously, researching hardware protocols, native HID APIs and operating system permissions would have been difficult to justify for such a small inconvenience.

AI changes that equation. We can explore unfamiliar technologies, experiment and build highly personalised tools that might only benefit one person.

It also makes me wonder whether engineers should maintain a list of ideas they have abandoned because they were too difficult or impractical at the time. Whenever a more capable model becomes available, some of those ideas may be worth revisiting.

The feasibility of an idea may have a surprisingly short shelf life.

My software KVM started with an annoying monitor button. It ended with two hardware protocols, a native Swift helper and a shortcut that switches my desktop setup.

Sometimes innovation is not about inventing new technology, but finding new ways to combine what already exists — or revisiting a problem with capabilities we didn't have before.
