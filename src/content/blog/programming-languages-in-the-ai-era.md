---
title: "Programming Languages in the AI Era: From Human Readability to Agent Enablement"
description: "Why AI-native programming languages should prioritize their audience, purpose, verification and feedback loops over new syntax."
author: "Min Wen"
pubDatetime: 2026-12-28T00:01:49.711Z
lang: "en"
draft: false
tags: ["AI","Software Engineering","Programming Languages","AI Agents"]
baseSlug: "programming-languages-in-the-ai-era"
featured: true
---

*What happens when the primary user of a programming language is no longer a human?*

For decades, programming languages have been designed primarily for humans.

We have debated syntax, readability, maintainability, abstraction, developer experience, and how easily a new developer can understand an existing codebase.

These are all reasonable priorities when humans are responsible for writing and maintaining software.

But as AI coding agents become increasingly capable, I wonder whether we need to fundamentally reconsider what a programming language is designed for.

The emergence of new languages such as Blood from Anomaly and Rattle from Anthropic makes this question particularly interesting.

Perhaps the next generation of programming languages is not about introducing better syntax.

Perhaps it is about enabling AI.

## Programming Languages Have Different Audiences

There has never been a single programming language that is best for everything.

Python prioritizes accessibility and development productivity. Rust emphasizes memory safety and performance. SQL provides a declarative way to work with data. Languages and tools such as Lean and Dafny focus on mathematical reasoning and formal verification.

Each serves a different purpose and audience.

However, historically, the primary author and consumer of source code has usually been a human.

AI introduces a new audience.

When an AI agent becomes the primary author, reader, and maintainer of source code, the relative importance of programming language design decisions begins to change.

Human readability remains valuable, but it may no longer be the dominant design constraint for every layer of a software system.

Instead, we might prioritize:

- Machine-readable semantics.
- Unambiguous contracts and constraints.
- Fast incremental compilation.
- Structured and actionable diagnostics.
- Automated verification.
- Predictable runtime performance.
- Efficient context consumption.
- Safe modification and composition.

The question shifts from:

> How can we make this language easier for humans to program in?

To:

> How can we make AI more effective at producing reliable software?

## The Feedback Loop Is the Real Developer Experience

One of the most important characteristics of an AI-native programming language may not be its syntax or even its runtime performance.

It may be the speed and quality of its feedback loop.

An AI coding agent operates through continuous iteration:

1. Generate an implementation.
2. Compile and validate it.
3. Observe errors and diagnostics.
4. Modify the implementation.
5. Run tests and benchmarks.
6. Repeat until the acceptance criteria are satisfied.

Unlike humans, agents can perform these iterations continuously, potentially exploring many alternative implementations.

However, every iteration consumes time, tokens, and computing resources.

Consider an agent performing 100 validation cycles.

If each validation takes 30 seconds, the agent spends 50 minutes waiting. If each takes 200 milliseconds, the total validation time is only 20 seconds.

This simplified example excludes inference and other execution costs, but it illustrates why feedback latency matters.

For humans, a slow compiler is frustrating.

For AI agents, a slow compiler can become a fundamental bottleneck in software production.

A compiler should therefore be seen not only as a tool that translates source code into executable instructions, but also as an independent feedback mechanism that helps an agent navigate toward a correct solution.

## Blood: Enabling Faster Software Construction

Blood, introduced by the team behind OpenCode, is an interesting example of this direction.

It combines several capabilities within its language and toolchain:

- Fast incremental compilation and checking.
- Ownership-based memory management.
- Typed effects.
- Built-in property-based testing.
- Model checking.
- Native execution and WebAssembly support.
- Integrated development tooling.

Individually, many of these ideas are not new.

What makes Blood interesting is how they come together.

Typed effects, for example, allow functions to explicitly declare the capabilities they depend on. This gives both the compiler and an AI agent more information about what a piece of code can do.

Built-in testing and model checking provide additional mechanisms for detecting incorrect implementations.

Fast incremental checking reduces the cost of experimentation.

From an AI-native perspective, these features collectively create an environment where agents can generate, validate, modify, and optimize software more efficiently.

Blood is still an early-stage language, and its performance claims require broader independent evaluation. Nevertheless, its design offers an interesting direction for general-purpose agent-driven software development.

[Blood on GitHub](https://github.com/anomalyco/blood)

## Rattle: Enabling Trust in AI-Generated Software

Anthropic's Rattle explores a different part of the problem.

Rather than primarily focusing on general-purpose software development, Rattle places formal verification at the center of its design.

Together with its proof assistant, AnTT, it explores how mathematical reasoning and verified compilation can provide stronger guarantees about software behavior.

Formal verification itself is not new. The challenge has traditionally been its cost.

Writing a mathematical proof can require considerably more effort and specialized knowledge than writing the implementation itself.

AI potentially changes that economic equation.

If agents can generate implementations, formal specifications, and mathematical proofs, verification may become practical in situations where it was previously too expensive.

Rattle remains an experimental research project, with important limitations in its verification coverage and trusted components.

But its direction is significant.

Where Blood explores how agents can construct software efficiently, Rattle explores how we can establish trust in the software they construct.

These are different objectives, and they do not necessarily require the same programming language.

## AI Will Write the Specifications Too

A common vision of AI-driven software development is that humans write specifications while AI generates implementations.

I suspect the reality will be different.

Humans may provide the original intent, business objectives, constraints, and preferences. But the detailed specifications will increasingly be generated by AI as well.

The same may be true for:

- Architecture designs.
- Implementation contracts.
- Test cases.
- Formal specifications.
- Mathematical proofs.
- Performance benchmarks.
- Technical documentation.

Humans may review and approve these artifacts, but they will not necessarily author them.

This creates a new challenge.

If an AI generates a specification, an implementation, and a proof that the implementation satisfies the specification, we still need to establish whether the specification accurately represents the original human intent.

A mathematically correct implementation can still solve the wrong problem.

Formal verification addresses the relationship between a specification and its implementation. It does not automatically establish that the specification reflects what humans actually want.

We therefore need independent validation mechanisms, behavioral examples, simulations, counterexamples, and human review at the appropriate boundaries.

## Human Readability Will Move to a Different Layer

I do not believe human readability will disappear.

Instead, it may move away from implementation details and toward higher-level representations of software behavior.

Humans may increasingly interact with:

- Business intent and requirements.
- Interactive prototypes.
- System behavior and simulations.
- Architectural decisions.
- Risk assessments.
- Verification evidence.
- Acceptance criteria.

Meanwhile, agents may work directly with source code, abstract syntax trees, formal specifications, dependency graphs, and mathematical proofs.

The programming language may become an interface between AI agents and deterministic verification systems, rather than primarily an interface between humans and computers.

Maintainability will also evolve.

Instead of asking whether a human can understand every implementation detail, we may increasingly ask whether an agent can safely modify a component without violating its contracts, introducing regressions, or consuming an unreasonable amount of context.

This is not the disappearance of maintainability.

It is a change in who maintains the software and what makes that maintenance reliable.

## Why AI Companies Are Exploring Their Own Languages

The emergence of programming languages from companies building AI systems and coding agents is particularly interesting.

I do not think the most important opportunity is to invent another syntax.

These companies are in a unique position to observe how AI agents interact with existing programming languages, compilers, testing frameworks, and development environments.

They can identify where agents struggle, where feedback is insufficient, where context is wasted, and where verification becomes expensive.

This creates an opportunity to co-design programming languages and AI agents.

Instead of building increasingly powerful agents around tools originally designed for humans, we can also redesign the tools to better enable the agents.

Different companies may pursue different objectives.

Some may focus on rapid application development. Others may focus on formal correctness, security, performance optimization, or distributed system reliability.

There is no reason to expect a single AI-native programming language to satisfy all these requirements.

We may instead see an ecosystem of specialized languages and toolchains, each optimized for a different part of the agentic software engineering lifecycle.

## New Metrics for Programming Languages

If AI becomes a primary consumer of programming languages, we may also need new ways to evaluate them.

Traditional benchmarks focus on runtime performance, memory consumption, compilation speed, and developer productivity.

AI-native programming languages could introduce additional metrics:

| Metric | What it measures |
|---|---|
| Token efficiency | How much context and inference are required to implement a feature |
| Feedback latency | How quickly an agent receives actionable validation results |
| Repairability | How effectively an agent can recover from errors |
| Context locality | How much of a codebase an agent must understand before making a change |
| Verification cost | The resources required to establish correctness |
| Parallelizability | How safely multiple agents can work on the same system |
| Regenerability | Whether implementations can be replaced without violating established behavior |

Ultimately, one metric may become particularly important:

**Cost per Verified Feature.**

Rather than measuring how many lines of code an agent generates, we should measure the total time, inference, computation, and verification effort required to deliver a feature that satisfies its acceptance criteria.

A language that produces slightly slower executables but enables significantly faster and more reliable development may be preferable for some applications.

For other applications, stronger mathematical guarantees may justify substantially higher verification costs.

The right language depends on the purpose.

## Towards an Agent-Native Software Factory

This thinking also influences how I envision a future Software Factory.

Rather than standardizing every agent on a single programming language, a Software Factory could select languages and verification strategies according to the requirements of each component.

A general-purpose application might prioritize fast iteration.

A financial transaction engine might prioritize formally verified invariants.

A performance-critical component might prioritize automated benchmarking and optimization.

A security-sensitive component might require stronger guarantees about capabilities and side effects.

The orchestration layer would coordinate these different workflows, maintaining specifications, contracts, dependencies, verification evidence, and performance constraints.

The implementation itself could become increasingly replaceable.

The durable assets of a software system might instead be its intent, contracts, invariants, behavioral expectations, and accumulated verification evidence.

## The Future Is Not About Syntax

For decades, we have designed programming languages to help humans communicate with computers.

Now, we have an opportunity to design programming languages that help AI agents construct, validate, optimize, and evolve software.

Blood and Rattle represent two early explorations of this possibility. They have different objectives, different strengths, and potentially different audiences.

Neither needs to become the universal programming language of the AI era.

What matters is whether they help AI agents become more capable, more efficient, and more reliable.

Perhaps the most important programming language innovation of the AI era will not be a new syntax, a new abstraction, or even a faster executable.

It will be a better feedback loop.

**The goal is not to create another programming language for humans to learn.**

**The goal is to create an environment in which AI can engineer software effectively, and humans can establish confidence in the results.**
