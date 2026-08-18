# Product Requirements Document (PRD)
## Google ReelMind — Intelligent Latent Interest Recommendation Agent

**Document Version:** 1.0.0  
**Project:** Google ReelMind (Google Prompt Wars Prototype)  
**Status:** Approved Architectural Specification  
**Author:** Lead Product Architect & AI Engineer  

---

## 1. Executive Summary

### 1.1 Product Name & Identity
* **Working Name:** Google ReelMind
* **Tagline:** *Understand your scroll. Discover your next technology interest.*
* **Product Archetype:** Google-native Agentic Recommendation & Latent Interest Inference Engine (Prompt Wars Competition Prototype).
* **Disclaimer:** *Google ReelMind is an independent competition prototype built on Google Cloud, Gemini, and Angular technologies for Google Prompt Wars; it is not an official Google consumer product.*

### 1.2 Core Mission
Modern students spend hours consuming short-form video content (Reels/Shorts). Most recommendation algorithms optimize exclusively for **watch time** and **click-through rate (CTR)**, trapping learners in superficial entertainment loops or shallow keyword echo chambers.

**Google ReelMind** bridges the gap between passive short-form media consumption and intentional, career-accelerating technology learning. Instead of matching surface keywords (e.g., "Java joke" $\rightarrow$ "Another Java joke"), ReelMind deploys a multi-stage **Gemini-powered Agentic Pipeline** that analyzes the semantic context of multiple interactions, infers underlying cognitive and career curiosities, filters out low-value hype/clickbait, and recommends foundational, high-value technical concepts accompanied by transparent, student-friendly explanations.

---

## 2. Problem Space & Analysis

### 2.1 The "Algorithm Knows You Too Well" Dilemma
Short-form algorithmic feeds excel at behavioral exploitation:
1. **Engagement Trap:** Algorithms serve content that triggers immediate dopamine rather than long-term utility.
2. **Surface Keyword Matching:** A student watching a programming joke is tagged with the literal keyword (e.g., `#java`), leading to an endless stream of redundant jokes rather than educational progression.
3. **The Hype & Clickbait Epidemic:** Searches or interests in tech are inundated with unvetted, low-depth hype (e.g., *"10 AI tools that will make you a millionaire in 24 hours"*), which distorts learning paths and creates tech fatigue.

### 2.2 The Built-in Trap Scenario
A student's recent interaction history consists of 4 distinct Reels:
1. **Reel A:** Java Memory Leak / Garbage Collection Meme (Comedy/Programming)
2. **Reel B:** "Day in the Life of a Google Software Engineer" (Lifestyle/Vlog)
3. **Reel C:** Technical Interview Humor on Graph Traversal / LeetCode (Career/Satire)
4. **Reel D:** M3 MacBook Pro vs. ThinkPad for Compiling Code (Hardware/Productivity)

```
                       ┌──────────────────────────────────────────────┐
                       │           STUDENT INTERACTION STREAM         │
                       │  • Java Meme        • SWE Lifestyle Vlog     │
                       │  • LeetCode Joke    • Dev Laptop Comparison  │
                       └──────────────────────┬───────────────────────┘
                                              │
                    ┌─────────────────────────┴─────────────────────────┐
                    ▼                                                   ▼
     [SHALLOW ALGORITHM (TRAPPED)]                        [GOOGLE REELMIND (INFERRED)]
     • Keyword Match: "Java"                              • Multi-Touchpoint Synthesis
     • Recommendation: "Another Java Meme"                • Inferred Latent Interest:
     • Hype Clickbait: "10 AI Tools to Get a Job"           "Software Engineering / Distributed Systems / DSA"
     • Educational Value: Zero                            • Recommendation: "System Design & Distributed State"
                                                          • Quality Filter: 98% Depth, 0% Hype
```

* **Shallow Engine Failure:** Treats each item in isolation or clusters on the highest frequency keyword (`Java` or `Meme`), recommending more entertainment memes or generic buzzword videos.
* **ReelMind Solution:** Synthesizes the semantic intersection of software development humor, industry lifestyle aspirations, technical interview hurdles, and workstation optimization to identify the latent goal: **Aspiring Professional Software Engineer / Systems Architect**.

---

## 3. Product Vision & Value Proposition

### 3.1 Target Users & Personas

#### Primary Persona: The Aspiring Engineer (Rohan, 20)
* **Background:** 2nd-year undergraduate in Computer Science.
* **Behavior:** Scrolls Instagram Reels / YouTube Shorts for 45 minutes between lectures. Enjoys programming memes, desk setup videos, and tech career vlogs.
* **Pain Point:** Feels overwhelmed by vast technical roadmaps (Distributed Systems, Cloud, AI). Does not realize his passive meme browsing reflects genuine career curiosities.
* **Goal:** Wants his casual scrolling habits turned into actionable, structured learning without feeling like he is being forced into a dry textbook.

#### Secondary Persona: The Tech Explorer (Priya, 23)
* **Background:** Non-CS STEM graduate transitioning into software.
* **Behavior:** Watches AI news summaries, productivity hacks, and Python automation shorts.
* **Pain Point:** Frequently deceived by hype reels promising overnight mastery with low-code AI wrappers.
* **Goal:** Needs an objective, hype-free mentor agent to guide her toward real technical fundamentals (e.g., APIs, Cloud deployment, Data Engineering).

### 3.2 Value Propositions
1. **Latent Interest Extraction:** Discovers what you *actually* want to learn from what you *enjoy* watching.
2. **Anti-Hype Quality Guarantee:** Autonomous AI evaluation judges reject sensationalist fluff and surface-level listicles.
3. **Explainable AI Mentor:** Every single recommendation provides clear evidence of *why* it was selected and *how* it expands the user's technical horizon.
4. **Non-Intrusive Guidance:** Embraces the student's existing leisure habits rather than demanding an unrealistic digital detox.

---

## 4. Output Contract (Prompt Wars Strict Requirement)

Every recommendation generated by Google ReelMind MUST strictly conform to the following standard structure:

```text
CURRENT REEL: [reference to the triggering reel or interaction session]
INTEREST DETECTED: [topic / underlying interest inferred by the agent]
WHY: [clear evidence synthesized from content and interaction history]
RECOMMENDED TECH REEL: [specific topic / title of recommended learning content]
CATEGORY: [AI / DSA / Java / HLD / Cybersecurity / Cloud / Hardware / Career / Other]
WHY THIS RECOMMENDATION: [explicit connection between latent interest and technical growth]
DIFFICULTY: [Beginner / Intermediate / Advanced]
CONFIDENCE: [High / Medium / Low]
```

---

## 5. Functional Requirements & Feature Breakdown

| Feature ID | Feature Name | Description | Priority |
| :--- | :--- | :--- | :--- |
| **FR-01** | **Reel Understanding Agent** | Analyzes multimodal/textual reel attributes (title, transcript, tags, tone) to extract topics, depth, hype rating, and apparent curiosity. | **P0 (Must-Have)** |
| **FR-02** | **Interaction Signal Matrix** | Captures user engagement vectors (Watched, Liked, Rewatched, Saved, Skipped) with weighted significance. | **P0 (Must-Have)** |
| **FR-03** | **Underlying Interest Inference Agent** | Cross-correlates multiple interactions over time to derive latent, high-level computer science and engineering domains. | **P0 (Must-Have)** |
| **FR-04** | **Dynamic Interest Graph** | Constructs an interactive node-edge topology mapping Surface Reels $\rightarrow$ Inferred Interests $\rightarrow$ Recommended Technical Disciplines. | **P0 (Must-Have)** |
| **FR-05** | **Recommendation Generator** | Generates tailored technical video recommendations that advance the user one step forward on the learning curve. | **P0 (Must-Have)** |
| **FR-06** | **Anti-Hype / Quality Judge** | Evaluates candidate recommendations against an 8-factor rubric; filters out clickbait and low-depth listicles. | **P0 (Must-Have)** |
| **FR-07** | **Standardized Explainability View** | Renders the exact Prompt Wars output block with interactive badges, evidence breakdowns, and confidence indicators. | **P0 (Must-Have)** |
| **FR-08** | **Source-Independent Reel Abstraction** | Decouples data ingestion via `ReelSource` interface with `MockReelSource` for deterministic demo testing. | **P0 (Must-Have)** |
| **FR-09** | **Live AI Reasoning Inspector** | Displays real-time agent thought streams and intermediate JSON artifacts for competition judges. | **P1 (Should-Have)** |
| **FR-10** | **Custom Seed Session Switcher** | Allows judges to test both the Official Trap scenario and custom multi-reel interaction sequences. | **P1 (Should-Have)** |

---

## 6. Non-Functional Requirements

### 6.1 Performance & Latency
* **Agent Pipeline Execution:** The multi-stage agent pipeline (Reel Understanding $\rightarrow$ Interest Inference $\rightarrow$ Candidate Gen $\rightarrow$ Quality Filter) must complete in under **3.5 seconds** when running on Gemini 1.5 Flash / Pro.
* **UI Responsiveness:** Angular 18/19 Standalone application with OnPush change detection and zero layout shift ($CLS < 0.05$).

### 6.2 Reliability & Determinism
* **Structured Output Schema:** All Gemini prompts must utilize strict JSON schemas (`responseSchema`) to prevent parsing failures.
* **Graceful Degradation:** If an individual agent stage times out, the pipeline must provide fallback reasoning with explicit lower confidence flags.

### 6.3 Brand & Ecosystem Alignment
* Built exclusively using the **Google Ecosystem** (Angular, Material Design 3, Google Fonts, Gemini API, Cloud Run, Firestore).
* No competing third-party APIs (no OpenAI, no Anthropic, no Supabase, no AWS/Vercel).

---

## 7. Scope Boundaries

### 7.1 In-Scope for Competition MVP
* Simulated Reel Feed with 8 curated seed videos representing diverse genres (including the 4-part Trap Scenario).
* Complete multi-agent pipeline orchestrated with TypeScript / Google Genkit / Gemini API.
* Dynamic SVG/Canvas Interest Graph visualization.
* Strict Prompt Wars explainability card.
* Interactive AI Thinking Room (Judge Inspector).
* Source-independent repository architecture (`MockReelSource`).

### 7.2 Explicitly Out-of-Scope for MVP
* Live YouTube Data API / OAuth Shorts ingestion (explicitly excluded for competition velocity and quota safety).
* Live Instagram/TikTok scraper pipelines.
* User authentication and payment gateways.
* Real-time multi-user chat or social feed sharing.
* Native mobile application wrappers (responsive web app only).

---

## 8. Success Criteria & Evaluation Rubric

| Criterion | Target Metric | Validation Method |
| :--- | :--- | :--- |
| **Trap Scenario Resolution** | 100% resolution of 4-reel trap into Software Engineering / Systems / DSA rather than pure Java. | Automated test assertion on inferred interest. |
| **Anti-Hype Filtering** | 100% rejection rate for synthetic clickbait candidates (e.g., "10 AI tools"). | Anti-Hype Judge threshold check ($HypeScore > 0.6 \implies Reject$). |
| **Output Contract Compliance** | 100% structural fidelity to Prompt Wars format. | Automated regex / schema validation on UI and API output. |
| **Judge Transparency** | Live step-by-step reasoning visible in UI. | Inspection of Thinking Stream component during execution. |

---
*End of Document 01 — PRD*
