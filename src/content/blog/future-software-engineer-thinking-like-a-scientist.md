---
title: "The Future Software Engineer: Thinking More Like a Scientist"
description: "As AI reduces the cost of implementation, software engineers can challenge historical assumptions and use experiments to make better decisions."
author: "Min Wen"
pubDatetime: 2026-12-17T21:32:03.708Z
lang: "en"
draft: false
tags: ["AI","Software Engineering","AI Engineering"]
baseSlug: "future-software-engineer-thinking-like-a-scientist"
featured: true
---

Recently, I've been experimenting with AI-assisted software development, and I've started to notice something interesting.

AI is not simply changing how we write code. It is challenging some of the assumptions we have made about software engineering for decades.

## 1. Stop assuming there is only one way to solve a problem

Imagine migrating a library from one programming language to another.

Traditionally, we might approach this as a one-to-one mapping exercise: preserve the interfaces, replicate the features, translate the implementation, and maintain compatibility wherever possible.

But is that necessarily the right approach anymore?

Many of the libraries, frameworks, abstractions, and developer tools we use today were designed before capable AI coding agents existed. They were designed around human limitations, human workflows, and the relatively high cost of writing and maintaining code.

When migrating a library today, perhaps we should ask a different set of questions:

- Which capabilities are genuinely valuable?
- Which abstractions exist primarily to make life easier for human developers?
- Which functionality requires deterministic, reusable implementations?
- Which parts could an AI agent generate or compose when needed?
- If we were designing this library today, with AI as one of its primary consumers, would we design it the same way?

The goal should not always be to reproduce what already exists. Sometimes, migration is an opportunity to rethink why it exists in the first place.

This doesn't mean abandoning libraries or reinventing everything. Reliable, tested, and reusable components remain extremely valuable. But we should become more deliberate about what deserves to be preserved and what can be left to AI to figure out.

## 2. Think more like a scientist

Another interesting change is the economics of experimentation.

In traditional software engineering, implementing the same feature in three different programming languages would often be considered wasteful.

We would normally evaluate the options, discuss the trade-offs, make an architectural decision, and then commit our engineering resources to that decision.

That made sense when implementation was expensive.

But what if we could now implement the same feature in Rust, Go, and Python, with relatively little human effort?

Instead of spending hours debating which language would be more suitable, we could build multiple implementations and compare them using real evidence:

- Performance and resource consumption
- Implementation complexity
- Reliability and correctness
- Maintainability
- Deployment and operational characteristics
- How effectively AI agents can understand and extend each implementation

We can form a hypothesis, run an experiment, collect evidence, and refine our decisions.

This is much closer to how scientists work.

Rather than treating architectural decisions purely as intellectual exercises, we can increasingly treat them as empirical questions.

Of course, generating multiple implementations does not automatically make an experiment meaningful. We still need well-defined requirements, consistent evaluation criteria, representative workloads, and the ability to interpret the results.

That is where engineering judgment becomes even more important.

## 3. From implementation scarcity to exploration abundance

For decades, software engineers have been trained to minimise unnecessary implementation effort.

Reuse existing libraries. Avoid duplication. Choose an architecture early. Don't build something you don't need.

These principles are still valuable, but they were also shaped by the economics of software development at the time.

As AI reduces the cost of implementation, some activities that were previously impractical become feasible.

We can explore multiple architectures before committing to one.

We can build competing prototypes.

We can challenge existing abstractions.

We can test ideas that would previously have remained theoretical.

We can even discard entire implementations without feeling that months of engineering effort have been wasted.

The cost of production ownership, security, verification, and maintenance has not disappeared. But the cost of discovering what might work is changing.

And that distinction matters.

## 4. The emerging role of the software engineer

I don't think the future software engineer is simply someone who becomes better at prompting AI to write code.

I think the role increasingly involves:

- Asking better questions
- Challenging historical assumptions
- Designing meaningful experiments
- Defining what success looks like
- Evaluating evidence
- Understanding trade-offs
- Deciding what should become a permanent software asset and what can be generated when needed

The engineer becomes not only a builder, but also an investigator.

Perhaps one of the most important skills in the AI era is knowing when not to follow the established way of doing things.

When implementation becomes cheaper, curiosity becomes more valuable.

The question is no longer just:

**How do we build this?**

It is also:

**How many different ways could we build this, and how can we discover which one actually works best?**

That, to me, is one of the most exciting possibilities for the future of software engineering.
