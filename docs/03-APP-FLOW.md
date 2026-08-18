# Application Flow & User Journey Document
## Google ReelMind — Intelligent Latent Interest Recommendation Agent

**Document Version:** 1.0.0  
**Project:** Google ReelMind (Google Prompt Wars Prototype)  
**Status:** Approved Architectural Specification  
**Author:** Lead UX Architect & Product Designer  

---

## 1. End-to-End User Experience Overview

Google ReelMind transforms a passive short-form video browsing session into an active, explainable technical discovery journey. The application guides the user (and competition judges) through a seamless 5-stage loop:

```
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│  1. ONBOARDING  │ ────► │ 2. INTERACTIVE  │ ────► │  3. LIVE AGENT  │
│  & PRESET PICK  │       │    REEL FEED    │       │  THINKING ROOM  │
└─────────────────┘       └─────────────────┘       └────────┬────────┘
                                                             │
                                                             ▼
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│ 6. JUDGE AUDIT  │ ◄──── │  5. PROMPT WARS │ ◄──── │ 4. INTERACTIVE  │
│ & PROMPT TRACE  │       │ RECOMMENDATION  │       │ INTEREST GRAPH  │
└─────────────────┘       └─────────────────┘       └─────────────────┘
```

---

## 2. Core User Journey: Resolving the Built-in Trap

The signature journey demonstrates the system bypassing shallow keyword traps and inferring foundational software engineering interests:

```
[STEP 1: INTERACTION STREAM]
Student watches 4 consecutive reels:
1. Java Memory Leak Meme (Liked, Rewatched)
2. Day in Life Google SWE (Liked, Watched 100%)
3. Graph Traversal / LeetCode Interview Joke (Saved)
4. M3 MacBook vs ThinkPad for Code Compilation (Watched 100%)
       │
       ▼
[STEP 2: TRIGGER ANALYSIS]
Student clicks "Analyze My Scroll" (or auto-triggers after 4 interactions)
       │
       ▼
[STEP 3: MULTI-STAGE REASONING]
• Stage 1 (Reel Understanding): Maps each reel to surface topics [Java, Vlog, LeetCode, Laptops].
• Stage 2 (Latent Inference): Synthesizes overlap -> Aspiring Software Engineer / Backend Systems.
• Stage 3 (Candidate Generation): Generates candidates [System Design, DSA Mastery, Cloud Native, 10 AI Tools].
• Stage 4 (Quality Judge): REJECTS "10 AI Tools" (Hype: 0.92); APPROVES "System Design & Distributed State" (Depth: 0.95).
       │
       ▼
[STEP 4: OUTPUT REVEAL]
UI displays the strict Prompt Wars formatted recommendation with interactive evidence links.
```

---

## 3. Screen-by-Screen Specifications

---

### Screen 1: Welcome & Preset Selector (`/`)
* **Purpose:** Introduces the product philosophy, frames the Prompt Wars challenge, and provides 1-click access to the Official Trap Scenario or Free-Scroll exploration.
* **Entry Point:** Initial URL load (`http://localhost:4200/`).
* **Visual Components:**
  * Hero Section with Google-inspired typography: *"Understand your scroll. Discover your next technology interest."*
  * Quick-Launch Presets:
    1. **"Official Trap Scenario (Recommended)"** (Pre-loads Java Meme + SWE Vlog + LeetCode Joke + Laptop comparison).
    2. **"AI & Data Science Explorer"** (Pre-loads Math meme + GPU unboxing + Python script + AI paper overview).
    3. **"Interactive Sandbox"** (Start with an empty reel feed).
* **Primary Actions:**
  * Click `[Launch Official Trap Demo]` $\rightarrow$ Navigates to `/feed?preset=trap_scenario`.
  * Click `[Start Sandbox Feed]` $\rightarrow$ Navigates to `/feed?preset=sandbox`.
* **State Management:** Initializes `SessionService` and sets `activePreset`.

---

### Screen 2: Interactive Reel Stream (`/feed`)
* **Purpose:** Simulates an authentic vertical short-form video experience while capturing granular user telemetry.
* **Entry Point:** `/feed` (via navigation or preset launcher).
* **Layout:** Centered vertical reel viewport (9:16 mobile aspect ratio on desktop with surrounding ambient glass elevation) and persistent Telemetry Drawer on the right.
* **Visual Components:**
  * **Video Mock Player:** Displays animated mock playback, simulated audio waves, creator handle, caption, and hashtag badges.
  * **Action Floating Rail:**
    * ❤️ `Like` (Toggle like status with micro-animation).
    * 🔄 `Rewatch` (Simulates high-engagement loop signal).
    * 🔖 `Save / Bookmark` (Simulates high-intent signal).
    * ⏭️ `Next Reel` / `Skip` (Advances stream).
  * **Telemetry Live Bar:** Displays active session engagement counter (`4/4 Interactions Captured`).
  * **Persistent Action Button:** `[✨ Analyze My Scroll]` (Becomes highlighted with pulsing Google-gradient glow once $\ge 3$ interactions occur).
* **Interaction Telemetry Captured:**
  * `watchTimeSeconds`, `totalDurationSeconds`, `didLike`, `didSave`, `didRewatch`, `didSkipEarly`.
* **Loading & Error States:**
  * Loading skeleton while `MockReelSource` fetches assets.
  * Error toast if network failure occurs.

---

### Screen 3: Live Agent Reasoning Room (`/analyze` or Modal/Drawer)
* **Purpose:** Visualizes real-time agent execution so judges see the 4-stage pipeline thinking step-by-step.
* **Entry Point:** Triggered by `[✨ Analyze My Scroll]`.
* **Visual Components:**
  * **Stage 1 Stepper:** `[Reel Understanding Agent]` $\rightarrow$ Shows tokens parsing tone, surface topics, and depth.
  * **Stage 2 Stepper:** `[Latent Interest Inference Agent]` $\rightarrow$ Displays the multi-touchpoint convergence animation (Java + Vlog + LeetCode + Laptop $\rightarrow$ Software Engineering).
  * **Stage 3 Stepper:** `[Candidate Generation Agent]` $\rightarrow$ Shows 4 candidate cards being drafted.
  * **Stage 4 Stepper:** `[Anti-Hype Quality Judge]` $\rightarrow$ Shows the real-time scoring meter rejecting clickbait and approving technical depth.
* **Transitions:** Automatically transitions to Screen 4 & Screen 5 upon completion ($< 2.5\text{s}$).

---

### Screen 4: Interactive Latent Interest Graph (`/interest-graph`)
* **Purpose:** Provides a dynamic topological map connecting the student's surface consumption to foundational engineering domains.
* **Entry Point:** Tab or direct step after analysis.
* **Visual Components:**
  * **Interactive Force-Directed / Hierarchical SVG Canvas:**
    * **Tier 1 (Surface Nodes):** Purple nodes representing the 4 watched Reels.
    * **Tier 2 (Extracted Topics):** Blue nodes representing `Garbage Collection`, `SWE Life`, `Time Complexity`, `Silicon Benchmarks`.
    * **Tier 3 (Latent Core):** Vibrant Amber central node: `Software Engineering & Distributed Systems`.
    * **Tier 4 (Target Recommendations):** Emerald Green nodes: `System Design Fundamentals`, `Database Indexing`.
  * **Node Hover Card:** Hovering any node displays its contribution weight, confidence score, and semantic distance.
  * **Filter Controls:** Toggle visibility of Hype Nodes (grayed out) vs. Approved Educational Nodes.

---

### Screen 5: Prompt Wars Recommendation Result (`/recommendations`)
* **Purpose:** Renders the strict Prompt Wars output structure with premium visual fidelity and complete explainability.
* **Entry Point:** Final state of the analysis pipeline.
* **Output Structure Enforcement:**

```text
┌─────────────────────────────────────────────────────────────────────────────────┐
│ 🎯 GOOGLE REELMIND RECOMMENDATION                                              │
├─────────────────────────────────────────────────────────────────────────────────┤
│ CURRENT REEL:                                                                   │
│ [Session-441] M3 MacBook Pro vs ThinkPad + Java GC Meme & SWE Lifestyle History │
│                                                                                 │
│ INTEREST DETECTED:                                                              │
│ Professional Software Engineering & High-Scale Systems Architecture             │
│                                                                                 │
│ WHY:                                                                            │
│ While individual videos featured Java syntax humor and hardware benchmarks,     │
│ the multi-touchpoint pattern demonstrates a strong aspiration toward real-world │
│ engineering practice, interview readiness, and developer environment mastery.  │
│                                                                                 │
│ RECOMMENDED TECH REEL:                                                          │
│ "How Distributed Caches Handle 100K Requests/Sec: Redis & System Design"        │
│                                                                                 │
│ CATEGORY:                                                                       │
│ HLD (High-Level Design & Distributed Systems)                                   │
│                                                                                 │
│ WHY THIS RECOMMENDATION:                                                        │
│ Bridges the student's curiosity about coding lifestyle and performance into an  │
│ essential industry skill: architectural design and distributed scalability.     │
│                                                                                 │
│ DIFFICULTY: [Intermediate]       CONFIDENCE: [High]     HYPE SCORE: [0.04 - Clean]│
└─────────────────────────────────────────────────────────────────────────────────┘
```

* **Interactive Elements:**
  * `[📋 Copy Prompt Wars Output]` $\rightarrow$ Copies exact formatted text to clipboard.
  * `[🔍 Inspect Raw Gemini Prompts & Audit Trace]` $\rightarrow$ Opens Screen 6.
  * `[🔄 Test Another Preset]` $\rightarrow$ Resets session and opens Screen 1.

---

### Screen 6: System Inspector & Judge Audit Room (`/system-inspector`)
* **Purpose:** For Prompt Wars evaluators to verify that the system is not hardcoded and uses genuine multi-stage Gemini agent reasoning.
* **Visual Components:**
  * **Agent Trace Tabs:**
    * Tab 1: Raw Gemini System Prompts & User Context.
    * Tab 2: Intermediate JSON Structured Responses.
    * Tab 3: Anti-Hype Score Breakdown Table (8 criteria evaluated).
    * Tab 4: Latency & Token Usage Telemetry.
  * **Interactive Model Tuning:** Sliders to adjust the Anti-Hype Threshold ($0.1$ to $0.9$) and re-run the judge stage live.

---

## 4. UI State Transitions & Signals Architecture

Angular Signals manage the reactive application state without unnecessary re-renders:

```typescript
// Core Reactive Signals in SessionState
export const activeSessionId = signal<string>('sess_init');
export const interactionHistory = signal<ReelInteraction[]>([]);
export const isPipelineRunning = signal<boolean>(false);
export const currentPipelineStage = signal<AgentStage>('IDLE');
export const activeInterestGraph = signal<InterestGraph | null>(null);
export const finalRecommendation = signal<PromptWarsOutput | null>(null);
export const agentAuditTraces = signal<AgentTrace[]>([]);
```

---
*End of Document 03 — APP FLOW*
