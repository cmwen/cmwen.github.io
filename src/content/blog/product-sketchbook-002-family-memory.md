---
title: "Product Sketchbook #002 — Family Memory: From Photos to Moments"
description: "Building a fully offline family memory platform on consumer hardware with progressive intelligence."
author: "Min Wen"
pubDatetime: 2026-12-05T04:30:43.376Z
lang: "en"
draft: false
tags: ["Product Sketchbook","Local-first","AI Engineering","Machine Learning","Product Design"]
baseSlug: "product-sketchbook-002-family-memory"
---

I've been building a family photo application with a fairly simple idea: bring together the intelligence of Google Photos and the desktop organisation experience of Picasa, but keep the photos, processing and intelligence on a server at home.

What started as a photo management project has become an exploration of something broader: can ordinary consumer hardware, specialised AI models and good software engineering create a genuinely magical experience without relying on the cloud?

## A home for family memories

I want a mobile app that synchronises photos to my home server and a desktop application that makes it easy to organise people, places and albums. The original media stays under the family's control.

Face embeddings can help group faces, with the user confirming who they belong to. Multimodal embeddings allow people to search for images using words rather than manually assigned tags. Small vision models can describe scenes, while traditional software extracts dates, GPS coordinates and camera metadata.

The goal is not just self-hosted storage. All core functionality and inference should work without internet access, using the home network where needed. Backups and access controls remain essential.

## Testing the idea on ordinary hardware

I've been running experiments on my mini PC rather than assuming that the application needs a dedicated GPU server.

Photo embeddings have been encouraging, at roughly two photos per second in preliminary testing, although I haven't retained precise measurements for that estimate. VisionPsy2 took about 1.2 seconds per photo in a WSL benchmark.

At that vision-model rate, an initial library of 50,000 photos could take nearly 17 hours to analyse, but 300 new photos would take about six minutes. Those are projections for one processing stage, not measured end-to-end throughput.

That distinction is important. A photo should be available to browse immediately after import. Intelligence can be added asynchronously, with new photos prioritised over historical backfill.

## From photos to moments

Initially, I hadn't considered video. Exploring it changed the product direction.

A photograph captures an instant. A video captures time, sound and activity. Imagine searching for a childhood memory and jumping straight to the relevant part of a video, or finding something a family member said years ago and hearing the original voice again.

My first video spike exposed a problem: embedding 12 selected frames took 131.69 seconds using WSL Sentence Transformers in float32 with two CPU threads. Was video search going to be too expensive?

A follow-up benchmark used the existing photo pipeline's Windows llama.cpp runtime, EmbeddingGemma 2 Q8_0 model and vision projector, with identical extracted frames and settings on CPU and Radeon 780M Vulkan.

| Sample | Selected frames | CPU median | Vulkan median |
|---|---:|---:|---:|
| 60-second speech | 12 | 50.08s | 8.73s |
| 30-second animation | 6 | 24.90s | 4.24s |

Each result is the median of three sequential passes after warm-up. The matched Vulkan speedup was 5.74–5.87×. The returned CPU and GPU vectors also showed strong numerical agreement, with a minimum cosine similarity of 0.99967122 across the 18 frames.

The first experiment used a different runtime, precision and thread budget, so it is not a valid baseline for calculating GPU-only speedup. The matched measurements exclude original video decoding and model loading, and do not establish semantic retrieval quality or end-to-end video performance.

The result gives me a practical direction: extract representative frames and reuse the photo pipeline, along with timestamped speech transcription. A dedicated video embedding model can wait until there is evidence that temporal understanding provides enough additional search value to justify its cost.

## Do we really need a local LLM?

As I worked through the architecture, I started questioning whether a general-purpose LLM was necessary at all.

Multimodal embeddings already enable natural-language image search. Databases handle dates, people and places. Full-text search can retrieve descriptions and transcripts. Much of the core experience can be built without a separate chat or reasoning model.

This led to a design principle I want to explore: progressive intelligence.

- Start with media storage, synchronisation and organisation.
- Add face recognition and semantic search.
- Enable richer visual descriptions when resources allow.
- Extend the same capabilities to video and speech.
- Add an optional local LLM for complex queries and personalised experiences.

These are independently enabled capabilities, not fixed hardware tiers. A machine without GPU acceleration should still be useful. A more capable machine can process the same workload faster or unlock additional features.

## Build capabilities first, make them accessible to an LLM

Not requiring an LLM does not mean designing an application that an LLM cannot use.

I want the application to expose reusable capabilities for searching media, finding people, retrieving events, ranking moments and creating albums. The mobile and desktop apps can use these directly. An optional local LLM could use the same operations through typed tools, potentially via MCP.

Imagine asking: “Find photos of my children playing at the beach when they were young, and choose three representative pictures from each year.”

The LLM could coordinate identity lookup, semantic search, date grouping and ranking. It would not need to inspect the entire library itself.

The same foundations could support personalised moments: memories from this day in previous years, growing-up timelines, rediscovered holidays and eventually family stories. Rules and ranking can produce many of these experiences without an LLM; generative narration can be added where it genuinely helps. Users should remain in control of what memories are surfaced.

## What remains to be discovered

Family Memory is under development. The early model benchmarks are encouraging, and the matched video-frame experiment makes GPU-assisted background indexing a promising candidate on my machine.

But speed is only one part of the experience. I still need to evaluate whether the embeddings actually retrieve the memories people want, whether background processing affects foreground responsiveness, how much power it uses, and how well the complete offline system works with everyday phone videos.

The product is an opportunity to find out whether specialised models and conventional software, composed thoughtfully, can deliver something more useful than simply putting a chatbot in front of a photo library.

The goal is to make intelligence progressive, hardware-aware and optional where possible, while keeping family memories private and accessible.

I don't yet know whether the finished experience will feel magical. That's what I want to find out by building it.

**Don't just archive media. Preserve moments.**
