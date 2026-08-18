# 🎯 Problem Statement Alignment Matrix — Google ReelMind

> **Official Competition Prompt:**
> *"Build a system that can look at a user's short-form video (Reel) consumption pattern and recommend the next tech interest they should explore."*
> — **Google Prompt Wars Hackathon**

---

## 📋 Comprehensive Alignment Matrix

| Evaluation Dimension | Problem Requirement | Google ReelMind Architectural Solution | Verification / Code Reference |
|---|---|---|---|
| **1. Multi-Reel Pattern Analysis** | System must analyze consumption behavior across multiple video reels, not just a single clip. | **Session-based multi-touchpoint tracking:** Tracks watch time, completion rate, likes (+0.35), saves (+0.45), rewatches (+0.40), and skips (-0.20) across a sequence of 4+ reels. | [`server/src/pipeline/recommendation.pipeline.ts`](file:///m:/Google%20ReelMind/server/src/pipeline/recommendation.pipeline.ts#L20-L40) |
| **2. Bypassing Keyword Traps (Cognition)** | System must avoid superficial keyword matching (e.g. recommending more Java memes to a student who watched a Java GC meme). | **Stage 2 Latent Interest Synthesis Agent:** Employs Gemini Pro to perform semantic cross-synthesis. Synthesizes Java memes + SWE vlogs + LeetCode jokes into **"Software Engineering & Backend Systems Architecture"**. | [`server/src/agents/latent-interest.agent.ts`](file:///m:/Google%20ReelMind/server/src/agents/latent-interest.agent.ts#L40-L90) |
| **3. Content Discovery & YouTube Integration** | System must discover real, engaging, high-quality technical video recommendations. | **Stage 3 Query Planner + YouTube Data API v3:** Translates synthesized latent intent into 3-4 distinct search queries, retrieving real YouTube Shorts with live metadata (thumbnails, view counts, duration). | [`server/src/agents/query-planner.agent.ts`](file:///m:/Google%20ReelMind/server/src/agents/query-planner.agent.ts#L20-L60) |
| **4. Anti-Hype Quality Filtering** | Recommendations must be educational, technically rigorous, and free from sensationalist clickbait. | **Stage 4 Anti-Hype Quality Judge Agent:** Evaluates candidate pool across an 8-factor rubric (Technical Depth: 0.20, Anti-Hype Penalty: 0.15, Educational Value: 0.15, Relevance: 0.15, Credibility: 0.10, Novelty: 0.10, Engagement: 0.10, Accessibility: 0.05). | [`server/src/agents/candidate-evaluator.agent.ts`](file:///m:/Google%20ReelMind/server/src/agents/candidate-evaluator.agent.ts#L30-L100) |
| **5. Standardized Prompt Wars Output** | System must output structured, explainable recommendations adhering strictly to competition contract. | **100% Schema-Compliant Output:** Generates `CURRENT REEL`, `INTEREST DETECTED`, `WHY`, `RECOMMENDED TECH REEL`, `CATEGORY`, `WHY THIS RECOMMENDATION`, `DIFFICULTY`, `CONFIDENCE`, `YOUTUBE LINK`, and `CREATOR`. | [`client/src/app/features/recommendation-card/recommendation-card.component.ts`](file:///m:/Google%20ReelMind/client/src/app/features/recommendation-card/recommendation-card.component.ts#L10-L60) |
| **6. Explainable AI & Topological Graph** | System must provide full transparency into how recommendations were resolved. | **Interactive 4-Tier Knowledge Graph:** Visualizes Level 1 (Reels) → Level 2 (Domain Topics) → Level 3 (Latent Core Node) → Level 4 (Recommendations) with highlighted champion resolution path. | [`server/src/pipeline/graph-builder.ts`](file:///m:/Google%20ReelMind/server/src/pipeline/graph-builder.ts#L10-L70) |

---

## 🔬 Scenario Walkthroughs

### 🎯 Scenario 1: The Official Trap (Humor → Deep Systems)
1. **Student Actions:**
   - Watched & Rewatched: *"When Java Garbage Collector Pauses in Production"* (Humor)
   - Watched & Saved: *"Realistic Day in the Life: Google SWE"* (Vlog)
   - Watched & Liked: *"Graph Traversal Interviews vs Real World Coding"* (Interview Satire)
   - Watched: *"M3 Max MacBook vs ThinkPad Compile Test"* (Benchmark)
2. **Naive Keyword Algorithm:** Queries `"Java funny meme"` $\rightarrow$ Suggests another meme (0% technical growth).
3. **Google ReelMind:**
   - Inferred Latent Interest: **"Software Engineering & Backend Systems Architecture"**
   - Planned YouTube Queries: `"system design shorts"`, `"backend architecture tutorial"`, `"distributed systems cache"`
   - Evaluated & Selected Champion: **"SQL vs NoSQL is the WRONG Question (System Design Tips)"** by *Hello Interview* (Technical Depth: 85%, Anti-Hype Score: 10%).

---

### 🤖 Scenario 2: The AI Explorer (Curiosity → Foundational Deep Learning)
1. **Student Actions:**
   - Watched & Saved: *"How Transformer Self-Attention Actually Works"*
   - Watched & Liked: *"LoRA Fine-Tuning: 70B Models on 24GB VRAM"*
2. **Google ReelMind:**
   - Inferred Latent Interest: **"AI Engineering, Large Language Models & Deep Learning Systems"**
   - Planned YouTube Queries: `"transformer architecture from scratch"`, `"vector database embeddings explained"`
   - Selected Champion: **"How Vector Embeddings Work in 60 Seconds"** (Technical Depth: 92%, Anti-Hype Score: 5%).

---

### 🛡️ Scenario 3: The Security & Systems Geek (Low-Level Curiosity → Defensive Security)
1. **Student Actions:**
   - Watched & Liked: *"Stack Buffer Overflow & Memory Exploitation"*
2. **Google ReelMind:**
   - Inferred Latent Interest: **"Systems Programming, Memory Safety & Low-Level Security"**
   - Selected Champion: **"Why Rust Prevents Memory Vulnerabilities"** (Technical Depth: 90%, Anti-Hype Score: 8%).
