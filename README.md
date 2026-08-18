<p align="center">
  <img src="https://img.shields.io/badge/Google%20Prompt%20Wars-Competition%20Prototype-1D4ED8?style=for-the-badge&logo=google&logoColor=white" />
  <img src="https://img.shields.io/badge/AI-Gemini%20Flash-059669?style=for-the-badge&logo=google-gemini&logoColor=white" />
  <img src="https://img.shields.io/badge/Content-YouTube%20Data%20API%20v3-DC2626?style=for-the-badge&logo=youtube&logoColor=white" />
  <img src="https://img.shields.io/badge/Frontend-Angular%2019-DD0031?style=for-the-badge&logo=angular&logoColor=white" />
  <img src="https://img.shields.io/badge/Backend-Express%20%2B%20TypeScript-1D4ED8?style=for-the-badge&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/Tests-Jest%20%2B%20Supertest-059669?style=for-the-badge&logo=jest&logoColor=white" />
</p>

# 🧠 Google ReelMind

### Understand your scroll. Discover your next technology interest.

> **Google ReelMind** is a **4-stage Gemini Agentic AI Pipeline** that analyzes a student's short-form video (Reel) consumption patterns and recommends the next tech interest they should explore — not by keyword matching, but by deep cognitive synthesis of viewing behavior.

> **⚠️ Disclaimer:** *Google ReelMind is an independent competition prototype built for the Google Prompt Wars competition. It is not an official Google consumer product.*

---

## 📋 Table of Contents

- [Problem Statement](#-problem-statement)
- [Solution Overview](#-solution-overview)
- [System Architecture](#-system-architecture)
- [4-Stage AI Pipeline Flow](#-4-stage-ai-pipeline-flow)
- [Agent Evaluation Studio](#-agent-evaluation-studio)
- [The Built-in Trap](#-the-built-in-trap-how-reelmind-solves-it)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Quickstart & Setup](#-quickstart--local-development)
- [Testing](#-testing)
- [API Endpoints](#-api-endpoints)
- [Security & Efficiency](#-security--efficiency)
- [Accessibility](#-accessibility-wcag-21)
- [Demo Walkthrough for Judges](#-live-demo-walkthrough-for-judges)
- [Prompt Wars Output Contract](#-strict-prompt-wars-output-contract)

---

## 🎯 Problem Statement

> *"Build a system that can look at a user's short-form video (Reel) consumption pattern and recommend the next tech interest they should explore."*
> — **Google Prompt Wars Competition**

**The Problem:** Modern students spend significant time scrolling through short-form video feeds (Reels/Shorts). Conventional algorithms optimize purely for dopamine and watch time, trapping students in shallow keyword echo chambers. A student watching a Java meme gets recommended more Java memes — never system design, never backend architecture.

**Our Solution:** Replace superficial keyword matching with a **multi-stage Gemini Agentic Pipeline** that synthesizes latent intellectual interests across multiple reel interactions.

---

## 💡 Solution Overview

Google ReelMind implements a **4-stage cognitive pipeline** powered by **Gemini AI** and **YouTube Data API v3**:

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                        GOOGLE REELMIND — HIGH-LEVEL FLOW                        │
│                                                                                  │
│   📱 Student Scrolls        🧠 AI Synthesizes         🎯 Recommends             │
│   Short-Form Reels     →    Latent Interest       →    Career-Accelerating       │
│   (Like/Rewatch/Save)       (Beyond Keywords)          YouTube Short             │
│                                                                                  │
│   ┌─────────────┐     ┌────────────────────┐     ┌──────────────────────┐       │
│   │ Java Meme   │     │ "This student is   │     │ "SQL vs NoSQL is the │       │
│   │ SWE Vlog    │ ──► │  interested in      │ ──► │  WRONG Question"    │       │
│   │ LeetCode    │     │  Software Systems   │     │  by Hello Interview │       │
│   │ Laptop Test │     │  Architecture"      │     │  (YouTube Shorts)   │       │
│   └─────────────┘     └────────────────────┘     └──────────────────────┘       │
└──────────────────────────────────────────────────────────────────────────────────┘
```

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                          SYSTEM ARCHITECTURE                                     │
│                                                                                  │
│  ┌────────────────────────────────────────────────────────┐                      │
│  │               FRONTEND (Angular 19 SPA)                │                      │
│  │                                                        │                      │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ │                      │
│  │  │   Reel   │ │ Thinking │ │ Interest │ │  Recom-  │ │                      │
│  │  │  Stream  │ │   Room   │ │  Graph   │ │ mendation│ │                      │
│  │  │   Feed   │ │ (Live AI)│ │  (SVG)   │ │   Card   │ │                      │
│  │  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘ │                      │
│  │       │             │            │             │       │                      │
│  │  ┌────┴─────────────┴────────────┴─────────────┴────┐ │                      │
│  │  │          SessionService (Signal State)            │ │                      │
│  │  └──────────────────────┬───────────────────────────┘ │                      │
│  └─────────────────────────┼─────────────────────────────┘                      │
│                            │ HTTP (REST API)                                     │
│  ┌─────────────────────────┼─────────────────────────────┐                      │
│  │               BACKEND (Express + TypeScript)           │                      │
│  │                         │                              │                      │
│  │  ┌─────────────────────┼──────────────────────────┐   │                      │
│  │  │    Security Layer   │   (Helmet + Rate Limit)  │   │                      │
│  │  └─────────────────────┼──────────────────────────┘   │                      │
│  │                        │                               │                      │
│  │  ┌─────────────────────▼──────────────────────────┐   │                      │
│  │  │         REST API Routes                         │   │                      │
│  │  │  /health  /reels/feed  /interactions/record     │   │                      │
│  │  │  /pipeline/analyze  /sessions/:id/graph         │   │                      │
│  │  └─────────────────────┬──────────────────────────┘   │                      │
│  │                        │                               │                      │
│  │  ┌─────────────────────▼──────────────────────────┐   │                      │
│  │  │     4-STAGE AI RECOMMENDATION PIPELINE          │   │                      │
│  │  │                                                 │   │                      │
│  │  │  Stage 1 ──► Stage 2 ──► Stage 3 ──► Stage 4   │   │                      │
│  │  │  (Perceive)  (Synthesize) (Plan)    (Judge)     │   │                      │
│  │  └─────────┬──────────────────────┬───────────────┘   │                      │
│  │            │                      │                    │                      │
│  │    ┌───────▼───────┐     ┌───────▼────────────┐       │                      │
│  │    │  Gemini API   │     │  YouTube Data API  │       │                      │
│  │    │  (Flash/Pro)  │     │  v3 + TTL Cache    │       │                      │
│  │    └───────────────┘     └────────────────────┘       │                      │
│  └────────────────────────────────────────────────────────┘                      │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## 🔄 4-Stage AI Pipeline Flow

```
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                    4-STAGE GEMINI AGENTIC RECOMMENDATION PIPELINE                     │
│                                                                                       │
│  ┌─────────────────────┐                                                              │
│  │   USER INTERACTIONS  │  Like (+0.35) | Rewatch (+0.40) | Save (+0.45) | Skip (-0.2)│
│  └──────────┬──────────┘                                                              │
│             │                                                                         │
│             ▼                                                                         │
│  ┌─────────────────────────────────────────────────────────────┐                      │
│  │  STAGE 1: REEL UNDERSTANDING AGENT (Perception)             │                      │
│  │  ─────────────────────────────────────────────               │                      │
│  │  Model: Gemini Flash | Temp: 0.2                            │                      │
│  │                                                              │                      │
│  │  Input:  Reel title, transcript, tags, creator, duration     │                      │
│  │  Output: surfaceTopic, primaryDomain, tone,                  │                      │
│  │          technicalDepthScore, hypeLevelScore,                 │                      │
│  │          apparentInterestSignal                               │                      │
│  │                                                              │                      │
│  │  Example: "Java GC Meme" → domain: "Programming Languages   │                      │
│  │           & Runtimes", depth: 0.45, tone: "humor"            │                      │
│  └──────────────────────────┬──────────────────────────────────┘                      │
│                             │                                                         │
│                             ▼                                                         │
│  ┌─────────────────────────────────────────────────────────────┐                      │
│  │  STAGE 2: LATENT INTEREST SYNTHESIS (Cognition)             │                      │
│  │  ─────────────────────────────────────────────               │                      │
│  │  Model: Gemini Pro (Core Engine) | Temp: 0.3                │                      │
│  │                                                              │                      │
│  │  Input:  All Stage 1 outputs + User interaction weights     │                      │
│  │  Output: inferredInterest, taxonomyPath[], trapBypassed,     │                      │
│  │          cognitiveReasoning, confidenceScore                  │                      │
│  │                                                              │                      │
│  │  KEY INSIGHT: Cross-synthesis across 4 reels reveals        │                      │
│  │  "Software Engineering & Systems Architecture" — NOT "Java"  │                      │
│  └──────────────────────────┬──────────────────────────────────┘                      │
│                             │                                                         │
│                             ▼                                                         │
│  ┌─────────────────────────────────────────────────────────────┐                      │
│  │  STAGE 3: YOUTUBE QUERY PLANNER (Intent Translation)        │                      │
│  │  ─────────────────────────────────────────────               │                      │
│  │  Model: Gemini Flash + YouTube Data API v3                   │                      │
│  │                                                              │                      │
│  │  Input:  Latent interest + taxonomy path                     │                      │
│  │  Output: 3-4 targeted YouTube search queries                 │                      │
│  │          + 12 retrieved YouTube Shorts candidates             │                      │
│  │                                                              │                      │
│  │  Queries: "system design shorts", "backend architecture      │                      │
│  │           tutorial", "software engineering fundamentals"      │                      │
│  └──────────────────────────┬──────────────────────────────────┘                      │
│                             │                                                         │
│                             ▼                                                         │
│  ┌─────────────────────────────────────────────────────────────┐                      │
│  │  STAGE 4: ANTI-HYPE QUALITY JUDGE (Evaluation)              │                      │
│  │  ─────────────────────────────────────────────               │                      │
│  │  Model: Gemini Flash | Temp: 0.1                            │                      │
│  │                                                              │                      │
│  │  Input:  12 YouTube candidates + latent interest             │                      │
│  │  Output: Ranked candidates with 8-factor evaluation:         │                      │
│  │                                                              │                      │
│  │  ┌──────────────────┬───────────────────────────────┐       │                      │
│  │  │ Factor           │ Weight                        │       │                      │
│  │  ├──────────────────┼───────────────────────────────┤       │                      │
│  │  │ Technical Depth  │ 0.20                          │       │                      │
│  │  │ Educational Val. │ 0.15                          │       │                      │
│  │  │ Anti-Hype Pen.   │ 0.15 (higher = worse)        │       │                      │
│  │  │ Relevance Match  │ 0.15                          │       │                      │
│  │  │ Credibility      │ 0.10                          │       │                      │
│  │  │ Novelty          │ 0.10                          │       │                      │
│  │  │ Engagement       │ 0.10                          │       │                      │
│  │  │ Accessibility    │ 0.05                          │       │                      │
│  │  └──────────────────┴───────────────────────────────┘       │                      │
│  │                                                              │                      │
│  │  Champion: "SQL vs NoSQL is the WRONG Question"              │                      │
│  │  Hype Score: 10% (Clean) | Depth: 85% (Rigorous)            │                      │
│  └─────────────────────────────────────────────────────────────┘                      │
│                                                                                       │
│  OUTPUT: Prompt Wars Standardized JSON + Topological Interest Graph                   │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 🧠 Agent Evaluation Studio

Judges can deep-dive into each specialized Gemini Agent under the **Judge Audit & Agents** tab:

| Agent | Model | Responsibility |
|---|---|---|
| 1. Content Understanding | Gemini Flash (Temp 0.2) | Parses tone, developer culture, depth baseline, and transcripts |
| 2. Latent Synthesis | Gemini Pro (Temp 0.3) | Weighted signal synthesis: Like (+0.35), Save (+0.45), Rewatch (+0.40). Resolves trap |
| 3. Query Planner | Gemini Flash + YouTube API v3 | Generates 3-4 adjacent search intents and retrieves 12 Shorts |
| 4. Anti-Hype Judge | Gemini Flash (Temp 0.1) | Evaluates 8-factor rubric; eliminates sensationalist fluff |

---

## ⚡ The Built-in Trap: How ReelMind Solves It

```
Student watches: Java GC Meme → SWE Vlog → LeetCode Joke → Laptop Benchmark

     ❌ SHALLOW KEYWORD ALGORITHM          ✅ GOOGLE REELMIND AGENT
     ─────────────────────────              ──────────────────────────
     Keyword Match: "Java"                  Multi-Touchpoint Synthesis
     Query: "Java Meme"                     Inferred Latent Interest:
     → Another Java Meme                      "Software Engineering &
     Hype Score: 0.95 (Clickbait)              Systems Architecture"
     Educational Value: 0%                  → "SQL vs NoSQL is the WRONG
                                              Question" (YouTube Shorts)
                                            Depth 85%, Hype 10%
```

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **AI Engine** | Google Gemini Flash / Pro | Structured JSON generation for all 4 agents |
| **Content API** | YouTube Data API v3 | Real-time YouTube Shorts candidate retrieval |
| **Frontend** | Angular 19 (Standalone) | Reactive SPA with Signal-based state management |
| **Backend** | Express.js + TypeScript | REST API with Zod validation |
| **Testing** | Jest + ts-jest + Supertest | 7 test suites, 18 tests, coverage reporting |
| **Security** | Helmet + express-rate-limit | CSP headers, DoS protection, payload limits |
| **Design** | Clean Editorial Light Theme | White canvas, Google color harmony, no dark-mode neon |

---

## 📁 Project Structure

```
reelmind-ai/
├── README.md                         # This file
├── package.json                      # Root monorepo scripts
├── .gitignore
│
├── client/                           # Angular 19 Frontend
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/
│   │   │   │   ├── models/           # TypeScript interfaces
│   │   │   │   └── services/         # SessionService (Signal state)
│   │   │   ├── features/
│   │   │   │   ├── feed/             # Reel Stream + Category Filter Bar
│   │   │   │   ├── interest-graph/   # SVG Topological Interest Graph
│   │   │   │   ├── pipeline-inspector/ # AI Thinking Room (Live Stages)
│   │   │   │   ├── recommendation-card/ # Prompt Wars Output Card
│   │   │   │   └── system-inspector/  # Agent Evaluation Studio
│   │   │   ├── shared/components/    # Header with skip-link & ARIA
│   │   │   └── app.component.ts      # Root layout with main-content
│   │   └── styles.scss               # Global design tokens + A11Y
│   └── angular.json
│
├── server/                           # Express.js Backend
│   ├── src/
│   │   ├── agents/                   # 4 Gemini AI Agents
│   │   │   ├── reel-understanding.agent.ts    # Stage 1: Perception
│   │   │   ├── latent-interest.agent.ts       # Stage 2: Cognition
│   │   │   ├── query-planner.agent.ts         # Stage 3: Intent Translation
│   │   │   └── candidate-evaluator.agent.ts   # Stage 4: Quality Judge
│   │   ├── config/
│   │   │   └── gemini.config.ts      # Gemini AI SDK configuration
│   │   ├── data/
│   │   │   └── seed-reels.ts         # 14 curated tech reels catalog
│   │   ├── models/
│   │   │   └── types.ts              # Shared TypeScript interfaces
│   │   ├── pipeline/
│   │   │   ├── recommendation.pipeline.ts  # 4-Stage Orchestrator
│   │   │   └── graph-builder.ts      # Topological graph generator
│   │   ├── services/
│   │   │   └── youtube.service.ts    # YouTube Data API v3 + TTL Cache
│   │   ├── sources/
│   │   │   └── mock-reel-source.ts   # Reel feed with category filtering
│   │   └── server.ts                 # Express app with security middleware
│   ├── tests/
│   │   ├── unit/                     # 6 unit test suites
│   │   └── integration/             # 1 integration test suite (Supertest)
│   ├── jest.config.js
│   ├── tsconfig.json
│   └── package.json
│
└── docs/                             # Documentation
    ├── 01-PRD.md                     # Product Requirements Document
    ├── 04-UI-UX-DESIGN-BRIEF.md
    └── 05-BACKEND-SCHEMA.md
```

---

## 🚀 Quickstart & Local Development

### Prerequisites
- **Node.js 18+** and **npm**
- **Gemini API Key** from [Google AI Studio](https://aistudio.google.com/)
- **YouTube Data API v3 Key** from [Google Cloud Console](https://console.cloud.google.com/)

### 1. Clone & Install

```bash
git clone https://github.com/P-mohith230/reelmind-ai.git
cd reelmind-ai

# Install server dependencies
cd server && npm install && cd ..

# Install client dependencies
cd client && npm install && cd ..
```

### 2. Configure Environment Variables

```bash
# Create server/.env
cat > server/.env << EOF
PORT=3000
NODE_ENV=development
GEMINI_API_KEY=your_gemini_api_key_here
YOUTUBE_API_KEY=your_youtube_data_api_v3_key_here
EOF
```

### 3. Start Services

```bash
# Start both Backend (Port 3000) and Angular Client (Port 4200) concurrently:
npm run dev

# Or start individually:
npm run start:server   # Express API on http://localhost:3000
npm run start:client   # Angular 19 SPA on http://localhost:4200
```

---

## 🧪 Testing

```bash
# Run all 7 test suites (18 tests)
cd server && npm test

# Run with coverage report
npm run test:coverage

# Run integration tests only
npm run test:e2e
```

### Test Suites

| Suite | File | Tests | Coverage |
|---|---|---|---|
| Stage 1: Reel Understanding | `reel-understanding.agent.spec.ts` | 2 | Perception & fallback |
| Stage 2: Latent Interest | `latent-interest.agent.spec.ts` | 2 | Trap bypass & single-category |
| Stage 3: Query Planner | `query-planner.agent.spec.ts` | 2 | Intent translation & fallback |
| Stage 4: Anti-Hype Judge | `candidate-evaluator.agent.spec.ts` | 1 | 8-factor evaluation |
| YouTube Service | `youtube.service.spec.ts` | 2 | API retrieval & TTL cache |
| Pipeline E2E | `recommendation.pipeline.spec.ts` | 1 | Full 4-stage orchestration |
| REST Integration | `api.spec.ts` | 8 | Health, feed, interactions, pipeline, graph |

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check with Gemini/YouTube status |
| `GET` | `/api/reels/feed` | Paginated reel feed (supports `?category=` filter) |
| `GET` | `/api/reels/:id` | Single reel document by ID |
| `POST` | `/api/interactions/record` | Record user interaction (Zod-validated) |
| `POST` | `/api/pipeline/analyze` | Execute 4-stage AI pipeline |
| `GET` | `/api/sessions/:id/graph` | Retrieve generated interest graph |

---

## 🔒 Security & Efficiency

| Feature | Implementation |
|---|---|
| **CSP Headers** | Helmet with X-Content-Type-Options: nosniff, HSTS |
| **Rate Limiting** | 300 req / 15 min per IP (express-rate-limit) |
| **Input Validation** | Zod schema validation on POST endpoints |
| **Payload Limits** | express.json({ limit: '1mb' }) |
| **Gzip Compression** | compression() middleware on all responses |
| **YouTube API Cache** | In-memory TTL cache (15-min expiry) |
| **Graceful Degradation** | Deterministic fallbacks when Gemini/YouTube APIs are unavailable |

---

## ♿ Accessibility (WCAG 2.1)

| Feature | Implementation |
|---|---|
| **Skip Navigation** | `<a class="skip-link">Skip to main content</a>` |
| **Screen Readers** | `.sr-only` class for visually hidden labels |
| **Focus Indicators** | High-contrast `:focus-visible` rings (3px offset) |
| **ARIA Roles** | `banner`, `tablist`, `tab`, `region`, `img`, `toolbar`, `tooltip`, `progressbar`, `alert` |
| **Keyboard Navigation** | Tab/Enter/Escape on graph nodes, all interactive elements |
| **Reduced Motion** | `@media (prefers-reduced-motion: reduce)` disables animations |
| **Alt Text** | Descriptive alt attributes on all images |

---

## 🧭 Live Demo Walkthrough for Judges

1. Open `http://localhost:4200/` in your browser.
2. Select **"🎯 Official Trap Scenario (Java → SWE)"** in the top preset selector.
3. Test the interactive controls on any reel:
   - Click **Like** (turns red heart with count).
   - Click **Rewatch** (spins replay icon and increments weight).
   - Click **Save** (fills golden bookmark).
   - Click **Next** to cycle reels and observe real-time telemetry.
4. Click the pulsing **`[✨ Analyze My Scroll]`** button.
5. Watch the **AI Thinking Room** execute Stages 1 through 4 in real-time.
6. Review the **Prompt Wars Card** with the live YouTube Short thumbnail.
7. Open **Judge Audit & Agents** → **Agent Evaluation Studio** to deep-dive into each agent.
8. Explore the **Semantic Interest Graph** on the topological canvas.

---

## 📋 Strict Prompt Wars Output Contract

Every final recommendation complies 100% with the official Prompt Wars output specification:

```text
CURRENT REEL: Session [sess_441] Multi-Reel History: When Java Garbage Collector
Pauses in Production | Realistic Day in the Life: Google Software Engineer |
Graph Traversal Interviews vs Real World Coding | M3 Max MacBook vs ThinkPad

INTEREST DETECTED: Software Engineering & Backend Systems Mastery

WHY: By synthesizing engagement across production performance memes, developer
hardware benchmarks, technical interview satire, and enterprise software vlogs,
the user demonstrates intent focused on professional software engineering and
high-scale backend system concepts.

RECOMMENDED TECH REEL: SQL vs NoSQL is the WRONG Question (System Design Tips)

CATEGORY: HLD
DIFFICULTY: Intermediate
CONFIDENCE: High

YOUTUBE LINK: https://www.youtube.com/shorts/tIvCjH2ETzo
CREATOR: Hello Interview
```

---

## 📄 License

This project is built for the **Google Prompt Wars** competition. All rights reserved.

---

<p align="center">
  <strong>Built with ❤️ using Google Gemini, YouTube Data API v3, Angular 19, and Express.js</strong>
</p>
