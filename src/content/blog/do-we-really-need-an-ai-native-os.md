---
title: "Do We Really Need an AI-Native OS? My Experience with Omarchy"
description: "Exploring Omarchy, the overlap between AI-native operating systems and development environments, and the search for a killer application."
author: "Min Wen"
pubDatetime: 2026-12-19T04:23:04.477Z
lang: "en"
draft: false
tags: ["AI","Software Engineering","Linux","Omarchy"]
baseSlug: "do-we-really-need-an-ai-native-os"
---

I've been experimenting with Omarchy recently, trying to understand what an AI-native operating system could offer to a software engineer.

Rather than simply exploring another Linux distribution, I wanted to answer a more fundamental question: if AI is becoming an essential part of how we develop software, should the operating system itself evolve to accommodate it?

After spending some time with Omarchy, I found several interesting ideas. However, I'm still looking for its killer application.

## A Different Way of Using a Computer

My first impression was that Omarchy offers a very different desktop experience.

It comes with built-in installation options for coding agents, automatic window management, workspaces, agent status indicators, and system-level dictation.

The environment feels particularly well suited to terminal-based development. You don't need to spend much time arranging windows, and when you're focused on a specific task, the tiling window manager makes the workspace feel organised.

I can understand why it is popular among developers who work extensively with AI coding agents.

However, when I started thinking about multitasking across different types of work, I became less convinced. Automatic window management is useful when the system's assumptions match your workflow, but those assumptions may not always hold.

Omarchy is a fairly opinionated environment. That can be both its strength and its limitation.

## The Most Interesting Feature: System-Level Awareness

One experience that stood out was when I asked a coding agent to build a native desktop application.

When the application crashed, Omarchy displayed a notification that allowed me to send the issue to an AI agent for investigation with a single click.

I really liked this experience.

Instead of manually finding logs, collecting information, and explaining what happened to the agent, the operating system became part of the debugging workflow.

This is more interesting to me than simply asking an agent to change OS settings.

It demonstrates a different kind of AI integration: the operating system is not just something the agent can control, but also a source of events and context that the agent can respond to.

Omarchy also provides a menu bar widget showing the number of running agents, as well as system-level dictation tooling. These are interesting steps towards making AI a first-class part of the desktop experience.

I haven't fully explored the voice interaction or detailed agent progress tracking yet, partly because I'm running Omarchy in a virtual machine and accessing it remotely.

## The Problem: I Already Have an AI Development Environment

The more I used Omarchy, the more I thought about how I currently work.

At work, I use an AI Development Environment (ADE) and tmux to manage multiple tasks and coding agents. I already have a central place where I can switch between different work contexts.

I rarely need to open and arrange multiple application windows.

Tools like Codex Desktop and Copilot are also increasingly bringing agent sessions, terminals, code changes, browser previews, and other development tools into a unified experience.

For many development tasks, the ADE itself is becoming the workspace.

This makes me question how much additional value an AI-native OS provides.

If my development environment already manages my agents, tasks, terminals, and browser interactions, do I really need the operating system to manage them again?

Perhaps an AI-native OS and an ADE are solving overlapping problems at different levels of abstraction.

## Where an AI-Native OS Might Make More Sense

I suspect the value of an AI-native OS depends heavily on the type of work you do.

For web and backend development, an ADE may already provide most of what you need.

However, for native application development, system configuration, performance tuning, hardware integration, and debugging across multiple applications, OS-level integration could become much more valuable.

These are situations where the operating system itself becomes part of the problem space.

I was impressed by how easily an agent could modify system configurations in Omarchy. But configuration is something I do occasionally, not something I need to change every day.

The distinction between technical capability and recurring practical value is important.

Just because AI makes something easier doesn't necessarily mean it will significantly improve my daily productivity.

## An Alternative Approach: Building on macOS

Interestingly, my recent experience with macOS has given me a different perspective.

With the help of coding agents, I've been building small native Swift applications for my own workflow, including an agent statistics menu bar application, a personal work browser, and a file manager.

It made me realise how accessible native application development has become.

Rather than adapting myself to a highly opinionated operating system, I can build small applications that adapt to the way I already work.

This represents another possible direction for AI-native computing.

One approach is to make the operating system highly programmable and accessible to AI agents.

Another is to make personal software so inexpensive to create that users can continuously extend their existing operating systems.

Both approaches are becoming increasingly practical because of AI.

## What Would Make an AI-Native OS Compelling?

For me, the killer application would need to go beyond convenient access to coding agents or automated system configuration.

Imagine an operating system that understands what I'm working on, tracks agents across different applications, responds intelligently to system events, and allows me to move seamlessly between human-driven and agent-driven work.

More importantly, it should provide these capabilities independently of any particular coding agent or development environment.

The operating system could become a vendor-neutral coordination layer between humans, AI agents, applications, and system resources.

That would be something genuinely interesting.

But even then, I would want to understand whether these capabilities require a different operating system, or whether they could be delivered through an application running on an existing one.

## My Current Take

I'm glad I tried Omarchy. It has some genuinely interesting ideas, and I can see why developers who prefer terminal-centric workflows find it appealing.

But for my current workflow, I haven't yet found a compelling reason to replace my existing environment.

Many of its benefits can already be achieved through an ADE, and its opinionated desktop experience may not be the best fit for general-purpose computing or multitasking.

I'll continue experimenting with it, particularly its system event integration and agent management capabilities.

Ultimately, the question isn't whether we can integrate AI more deeply into an operating system.

It's whether that deeper integration creates meaningful value that an application or development environment cannot already provide.

Perhaps the future of AI-native computing isn't necessarily a new operating system. It might simply be a new relationship between humans, agents, applications, and the operating systems we already use.
