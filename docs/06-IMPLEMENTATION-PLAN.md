# Step-by-Step Implementation Plan
## Google ReelMind — Intelligent Latent Interest Recommendation Agent

**Document Version:** 1.0.0  
**Project:** Google ReelMind (Google Prompt Wars Prototype)  
**Status:** Approved Implementation Blueprint  
**Author:** Lead Product Architect & AI Engineer  

---

## 1. Execution Strategy & Velocity Principles

To maximize competition scoring within the allocated implementation timeframe, Google ReelMind follows an **MVP-First, High-Precision Agentic Pipeline** strategy:
1. **Zero Distraction Architecture:** Build the core 4-stage Gemini Agent pipeline first with structured JSON outputs.
2. **Pre-Engineered Seed Fixtures:** Use `MockReelSource` with the 8 deterministic benchmark reels to guarantee 100% test reproducibility for judges.
3. **Reactive Angular 18/19 Shell:** Leverage Angular Signals and Angular Material (M3) for rapid component assembly with zero bloat.

---

## 2. Phase-by-Phase Implementation Roadmap

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ PHASE 1: Scaffolding ──► PHASE 2: Mock Ingestion ──► PHASE 3: Gemini Agent Pipeline    │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ PHASE 4: Anti-Hype Judge ──► PHASE 5: Graph Engine ──► PHASE 6: Angular UX & Feed UI   │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ PHASE 7: Prompt Wars Output ──► PHASE 8: Trap Test ──► PHASE 9: Cloud Deployment       │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

### Phase 1: Workspace Scaffolding & Google Ecosystem Setup
* **Goal:** Initialize the Angular frontend workspace and Cloud Run / Express backend TypeScript service.
* **Tasks:**
  1. Initialize Angular 18/19 workspace (`npm create @angular@latest`).
  2. Configure Angular Material 3 (`ng add @angular/material`) and import Google Fonts (`Google Sans`, `Inter`, `JetBrains Mono`).
  3. Initialize `/server` TypeScript workspace with `@google/genai` (or `@google/generative-ai`), `express`, `cors`, `zod`, and `dotenv`.
  4. Create root configuration files (`tsconfig.json`, `.env.example`).
* **Dependencies:** Node.js v20+, Angular CLI.
* **Done Criteria:** Both frontend (`ng serve`) and backend (`ts-node server.ts`) start cleanly with CORS communication established.

---

### Phase 2: Domain Data Modeling & Seed Source (`MockReelSource`)
* **Goal:** Implement core data interfaces and the source-independent reel repository.
* **Tasks:**
  1. Create `/src/app/core/models` and `/server/src/models` sharing TypeScript interfaces (`ReelDocument`, `ReelInteraction`, `PromptWarsOutput`).
  2. Implement `IReelSource` interface and instantiate `MockReelSource` populated with the 8 benchmark seed reels (4 Trap Reels + 1 Clickbait Hype + 1 Gaming + 2 Educational Tech).
  3. Create REST endpoint `GET /api/reels/feed` to serve reels to the frontend.
* **Dependencies:** Phase 1.
* **Done Criteria:** Backend responds with 8 structured reels containing transcripts, tags, and baseline scores.

---

### Phase 3: Gemini 1.5 Multi-Stage Agent Pipeline
* **Goal:** Construct the core agentic reasoning engine using structured JSON outputs.
* **Tasks:**
  1. Setup Gemini SDK client in `/server/src/config/gemini.config.ts` using `gemini-1.5-flash` and `gemini-1.5-pro`.
  2. Implement **Agent 1: Reel Understanding Agent** (`reel-understanding.agent.ts`) with `ReelUnderstandingSchema`.
  3. Implement **Agent 2: Latent Interest Inference Agent** (`latent-interest.agent.ts`) with multi-touchpoint synthesis and `LatentInterestSchema`.
  4. Implement **Agent 3: Candidate Generator Agent** (`candidate-generator.agent.ts`) producing 3-4 progressive tech topics.
* **Dependencies:** Phase 2, Valid `GEMINI_API_KEY`.
* **Done Criteria:** Calling `LatentInterestAgent` with the 4 trap reels outputs `"Software Engineering / Systems / DSA"` with $>90\%$ confidence.

---

### Phase 4: Anti-Hype & Quality Evaluation Judge
* **Goal:** Implement the automated gatekeeper to filter out clickbait and shallow hype.
* **Tasks:**
  1. Implement **Agent 4: Quality & Anti-Hype Judge** (`anti-hype-judge.agent.ts`) with the 8-Factor scoring rubric.
  2. Add programmatic rejection threshold: if $HypeScore > 0.50$, discard candidate and flag rejection reason.
  3. Format the champion recommendation into the strict Prompt Wars schema.
  4. Expose `POST /api/pipeline/analyze` to execute the full pipeline end-to-end.
* **Dependencies:** Phase 3.
* **Done Criteria:** Candidate "10 AI Tools to Get Rich" is 100% rejected, while "Distributed Consensus & Raft" or "System Design Fundamentals" is approved.

---

### Phase 5: Dynamic Interest Graph Topology Engine
* **Goal:** Generate the 4-tier node-edge graph topology representing the semantic traversal path.
* **Tasks:**
  1. Implement `/server/src/pipeline/graph-builder.ts` converting interaction logs and agent outputs into `GraphNode[]` and `GraphEdge[]`.
  2. Assign distinct hierarchical levels and Material colors (Purple $\rightarrow$ Blue $\rightarrow$ Amber $\rightarrow$ Emerald).
  3. Expose `GET /api/sessions/:sessionId/graph`.
* **Dependencies:** Phase 4.
* **Done Criteria:** API returns structured nodes and edges connecting surface reels to the champion recommendation.

---

### Phase 6: Angular Frontend Feed & Interaction Experience
* **Goal:** Build the vertical reel simulated player and capture real-time student interactions.
* **Tasks:**
  1. Create `FeedComponent` and `ReelCardComponent` with 9:16 aspect ratio, animated visualizer, creator tags, and captions.
  2. Implement interaction triggers: `Like` (toggle), `Rewatch` (loop count), `Save` (bookmark), and `Skip`.
  3. Implement `SessionService` to track telemetry and synchronize with backend `POST /api/interactions/record`.
  4. Add preset quick-launcher for the Official Trap Scenario.
* **Dependencies:** Phase 2.
* **Done Criteria:** User can scroll through reels, like/save them, and see the interaction counter update reactively.

---

### Phase 7: Dynamic SVG/Canvas Graph & Reasoning Stepper UI
* **Goal:** Render the dynamic interest graph and real-time agent thought stream.
* **Tasks:**
  1. Create `PipelineInspectorComponent` displaying step-by-step progress with animated pulses for each agent stage.
  2. Create `InterestGraphComponent` using SVG/Canvas with node hover tooltips, animated bezier curves, and path highlighting.
  3. Integrate filter chips to toggle Hype vs. Educational nodes.
* **Dependencies:** Phase 5, Phase 6.
* **Done Criteria:** Clicking "Analyze My Scroll" renders live agent thoughts followed by an interactive, animated topological graph.

---

### Phase 8: Strict Prompt Wars Output Component & Clipboard Action
* **Goal:** Render the official recommendation card meeting 100% of competition specifications.
* **Tasks:**
  1. Create `RecommendationCardComponent` implementing the exact required layout:
     * `CURRENT REEL`
     * `INTEREST DETECTED`
     * `WHY`
     * `RECOMMENDED TECH REEL`
     * `CATEGORY`
     * `WHY THIS RECOMMENDATION`
     * `DIFFICULTY`
     * `CONFIDENCE`
  2. Add `[📋 Copy Prompt Wars Output]` button with standard clipboard formatting.
  3. Add `AntiHypeMeterComponent` showing clean score badge and technical depth meter.
* **Dependencies:** Phase 4, Phase 7.
* **Done Criteria:** UI renders the exact formatted block and copies valid markdown to clipboard.

---

### Phase 9: System Inspector & Judge Audit Room
* **Goal:** Provide competition judges with complete transparency into prompts, tokens, and scoring breakdowns.
* **Tasks:**
  1. Create `SystemInspectorComponent` with tabs for:
     * Raw Gemini System Prompts.
     * Intermediate JSON schemas.
     * 8-factor anti-hype scoring matrix.
     * Pipeline latency & token metrics.
  2. Add interactive Anti-Hype threshold slider to re-evaluate candidates live.
* **Dependencies:** Phase 8.
* **Done Criteria:** Judges can inspect all intermediate reasoning steps and audit model decisions.

---

### Phase 10: Polish, Responsive Design & Accessibility
* **Goal:** Ensure flawless mobile and desktop responsiveness, theme harmony, and WCAG AA contrast.
* **Tasks:**
  1. Verify dual-pane layout on desktop ($>1200\text{px}$) and tabbed swipe navigation on mobile ($<1024\text{px}$).
  2. Audit all contrast ratios against WCAG AA standards.
  3. Add keyboard shortcuts (`Space` to like, `Down Arrow` for next reel, `Enter` to analyze).
* **Dependencies:** Phase 9.
* **Done Criteria:** Clean responsive behavior on mobile and desktop viewports with zero layout shift.

---

### Phase 11: End-to-End Test Suite & Verification
* **Goal:** Execute comprehensive automated and manual verification against competition criteria.
* **Tasks:**
  1. Create integration test verifying that the 4 Trap Reels produce a Software Engineering recommendation rather than a single Java joke.
  2. Create test asserting that clickbait candidates are rejected by the Anti-Hype judge.
  3. Validate regex compliance on the Prompt Wars output format.
* **Dependencies:** Phase 10.
* **Done Criteria:** 100% test pass rate across all verification criteria.

---

### Phase 12: Deployment on Google Cloud
* **Goal:** Deploy the prototype to Google Cloud Run and Firebase App Hosting.
* **Tasks:**
  1. Create multi-stage `Dockerfile` for Cloud Run backend service.
  2. Configure `firebase.json` for Firebase App Hosting / Hosting distribution.
  3. Inject `GEMINI_API_KEY` via Google Cloud Secret Manager.
  4. Perform production sanity check on live URL.
* **Dependencies:** Phase 11.
* **Done Criteria:** Publicly accessible HTTPS URL running the full application on Google Cloud infrastructure.

---
*End of Document 06 — IMPLEMENTATION PLAN*
