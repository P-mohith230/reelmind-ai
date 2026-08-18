# Technical Requirements Document (TRD)
## Google ReelMind — Intelligent Latent Interest Recommendation Agent

**Document Version:** 1.0.0  
**Project:** Google ReelMind (Google Prompt Wars Prototype)  
**Status:** Approved Architectural Specification  
**Author:** Lead Product Architect & AI Engineer  

---

## 1. System Architecture Overview

Google ReelMind is built as a **Google-Native, Agentic Cloud Architecture**. It decouples frontend interaction simulation, agentic reasoning pipelines, and content source abstraction to deliver sub-second latency, deterministic JSON parsing, and full explainability.

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                                 PRESENTATION LAYER                                      │
│  Angular 18/19 Standalone + Angular Material (M3) + Signals + Interactive D3/SVG Graph  │
└────────────────────────────────────────────┬────────────────────────────────────────────┘
                                             │ HTTPS / JSON REST
                                             ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                                APPLICATION / BACKEND API                                │
│          Google Cloud Run (Node.js / Express / TypeScript / Genkit Orchestrator)        │
└───────┬────────────────────────────────────┬───────────────────────────────────┬────────┘
        │                                    │                                   │
        ▼                                    ▼                                   ▼
┌──────────────────┐               ┌──────────────────┐                ┌──────────────────┐
│  AI AGENT ENGINE │               │ DATA PERSISTENCE │                │ INGESTION SOURCE │
│  Gemini 1.5 Flash│               │  Cloud Firestore │                │ `ReelSource` API │
│  Gemini 1.5 Pro  │               │ (NoSQL Database) │                │ MockReelSource   │
│  (Google GenAI)  │               │                  │                │ (Future YouTube) │
└──────────────────┘               └──────────────────┘                └──────────────────┘
```

---

## 2. Google Technology Stack Justification

To maintain strict alignment with the Google Developer Ecosystem, the stack is constructed exclusively around Google technologies:

| Layer | Selected Technology | Technical Rationale & Role |
| :--- | :--- | :--- |
| **Frontend Framework** | **Angular 18/19** (TypeScript) | Standalone components, reactive Signals, OnPush change detection, robust type safety, and direct Google pedigree. |
| **UI Design System** | **Angular Material 3** + Google Fonts | Implements Material Design 3 design tokens (`Roboto`, `Inter`, `JetBrains Mono`), sleek cards, elevation, and responsive grids. |
| **AI Foundation** | **Gemini 1.5 Pro & Gemini 1.5 Flash** | Multi-token context window, superior structured JSON adherence via `responseSchema`, rapid inference speed ($<1.2s$), and high-order reasoning for multi-reel synthesis. |
| **Agent Orchestration** | **Google Genkit** / TypeScript Agent Pipes | Declarative agent flow definitions, typed tool calling, automated schema validation with Zod, and native OpenTelemetry tracing. |
| **Backend Compute** | **Google Cloud Run** | Containerized serverless compute with zero-scale capability, rapid cold-starts, and native VPC/Secret integration. |
| **Database** | **Google Cloud Firestore** | Serverless NoSQL document store; supports sub-10ms queries for session history, interest graphs, and candidate evaluations. |
| **Deployment / Hosting** | **Firebase App Hosting / Cloud Run** | Direct GitHub integration, CDN caching, SSL provisioning, and Google edge routing. |
| **Secret Management** | **Google Cloud Secret Manager** | Secure storage and runtime injection of `GEMINI_API_KEY` and Firebase service credentials. |
| **Observability** | **Google Cloud Logging / Tracing** | Centralized streaming of agent reasoning steps, latency breakdowns, and token consumption metrics. |

### Explicit Exclusion of Non-Google Competitors
To ensure competition integrity, the following third-party platforms are **strictly prohibited** from this codebase:
* ❌ **AI Providers:** No OpenAI (GPT-4o), Anthropic (Claude), Cohere, Mistral, or Groq.
* ❌ **Databases / Backends:** No Supabase, AWS DynamoDB, MongoDB Atlas, CouchDB, or Appwrite.
* ❌ **Vector Stores:** No Pinecone, Weaviate, Qdrant, or Milvus (latent inference is achieved via agentic graph synthesis).
* ❌ **Hosting:** No Vercel, Netlify, Render, Railway, AWS, or Azure.
* ❌ **Auth / Utility:** No Clerk, Auth0, Stripe, or Supabase Auth.

---

## 3. Data Ingestion Abstraction (`ReelSource`)

To satisfy the **MVP First** time constraint without sacrificing future extensibility, content ingestion is decoupled behind the `ReelSource` interface.

```typescript
export interface ReelMetadata {
  id: string;
  title: string;
  creator: string;
  durationSeconds: number;
  transcript: string;
  tags: string[];
  thumbnailUrl: string;
  surfaceTopic: string;
  apparentCategory: 'Comedy' | 'Vlog' | 'Interview' | 'Hardware' | 'Tutorial' | 'AI News' | 'Gaming';
  hypeIndicators: string[];
}

export interface IReelSource {
  getReelById(id: string): Promise<ReelMetadata>;
  getFeedReels(limit?: number): Promise<ReelMetadata[]>;
  searchReels(query: string): Promise<ReelMetadata[]>;
}
```

* **Current Implementation:** `MockReelSource` — Deterministic in-memory / Firestore seed collection featuring 8 engineered Reels (including the 4-part trap scenario and anti-hype targets).
* **Future Live Extension:** `YouTubeShortsSource` — Implements `IReelSource` using the YouTube Data API v3 without requiring any refactoring of the AI Agent Pipeline.

---

## 4. Multi-Stage AI Reasoning Pipeline

Rather than relying on a single monolithic prompt, Google ReelMind uses a **4-stage progressive reasoning pipeline**. This guarantees intermediate inspectability, reduces hallucination, and enables fine-grained quality filtering.

```
┌─────────────────────────┐
│ 1. Reel Understanding   │ ➔ Extracts topic, tone, depth, and apparent curiosity.
└───────────┬─────────────┘
            ▼
┌─────────────────────────┐
│ 2. Interest Inference   │ ➔ Multi-touchpoint synthesis: discovers latent CS/Engineering goal.
└───────────┬─────────────┘
            ▼
┌─────────────────────────┐
│ 3. Candidate Generation │ ➔ Generates 3-5 progressive, non-obvious next-step tech topics.
└───────────┬─────────────┘
            ▼
┌─────────────────────────┐
│ 4. Quality & Anti-Hype  │ ➔ Evaluates educational depth vs hype; filters clickbait listicles.
└───────────┬─────────────┘
            ▼
┌─────────────────────────┐
│ 5. Strict Output Format │ ➔ Assembles Prompt Wars compliant explainability contract.
└─────────────────────────┘
```

---

## 5. Agent Specifications & Prompt Contracts

### 5.1 Agent 1: Reel Understanding Agent
* **Model:** `gemini-1.5-flash`
* **Temperature:** `0.2`
* **Task:** Analyzes individual reel transcript, title, tags, and creator tone to produce structured semantic descriptors.

```typescript
export const ReelUnderstandingSchema = {
  type: 'object',
  properties: {
    reelId: { type: 'string' },
    surfaceTopic: { type: 'string' },
    primaryDomain: { type: 'string' },
    subTopics: { type: 'array', items: { type: 'string' } },
    tone: { type: 'string', enum: ['humor', 'inspirational', 'educational', 'promotional', 'critical'] },
    technicalDepthScore: { type: 'number', description: '0.0 (pure fluff) to 1.0 (deep tech)' },
    apparentInterestSignal: { type: 'string' },
    hypeLevelScore: { type: 'number', description: '0.0 (grounded) to 1.0 (extreme clickbait)' },
  },
  required: ['reelId', 'surfaceTopic', 'primaryDomain', 'technicalDepthScore', 'apparentInterestSignal', 'hypeLevelScore']
};
```

### 5.2 Agent 2: Latent Interest Inference Agent
* **Model:** `gemini-1.5-pro`
* **Temperature:** `0.3`
* **Task:** Synthesizes the full interaction history (watches, likes, saves, rewatches). Rejects naive single-keyword clustering and identifies the underlying cognitive/career vector.

```typescript
export const LatentInterestSchema = {
  type: 'object',
  properties: {
    inferredLatentInterest: { type: 'string', description: 'Broader technological / career discipline' },
    interestTaxonomyPath: { type: 'array', items: { type: 'string' }, description: 'e.g. ["Programming", "Software Engineering", "Distributed Systems"]' },
    reasoningChain: { type: 'string', description: 'Step-by-step synthesis of why these multi-reel interactions reveal this latent intent.' },
    contributingSignals: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          reelId: { type: 'string' },
          interactionWeight: { type: 'number' },
          observedSignal: { type: 'string' }
        }
      }
    },
    confidence: { type: 'string', enum: ['High', 'Medium', 'Low'] }
  },
  required: ['inferredLatentInterest', 'interestTaxonomyPath', 'reasoningChain', 'contributingSignals', 'confidence']
};
```

### 5.3 Agent 3: Recommendation Candidate Generator
* **Model:** `gemini-1.5-pro`
* **Temperature:** `0.4`
* **Task:** Produces 3-4 progressive learning candidates related to the inferred latent interest (e.g., from Java Meme $\rightarrow$ System Design / Cloud Architecture).

```typescript
export const RecommendationCandidatesSchema = {
  type: 'object',
  properties: {
    candidates: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          candidateId: { type: 'string' },
          title: { type: 'string' },
          targetCategory: { type: 'string', enum: ['AI', 'DSA', 'Java', 'HLD', 'Cybersecurity', 'Cloud', 'Hardware', 'Career', 'Other'] },
          conceptualDepth: { type: 'string', enum: ['Beginner', 'Intermediate', 'Advanced'] },
          proposedBridgeExplanation: { type: 'string' },
          coreTechnicalFocus: { type: 'string' }
        },
        required: ['candidateId', 'title', 'targetCategory', 'conceptualDepth', 'proposedBridgeExplanation', 'coreTechnicalFocus']
      }
    }
  },
  required: ['candidates']
};
```

### 5.4 Agent 4: Quality & Anti-Hype Judge
* **Model:** `gemini-1.5-flash`
* **Temperature:** `0.1`
* **Task:** Rigorously scores candidates against the 8-Factor Anti-Hype Rubric. Any candidate with $HypeScore > 0.5$ or $TechnicalDepth < 0.6$ is rejected. Selects the champion recommendation.

```typescript
export const QualityEvaluationSchema = {
  type: 'object',
  properties: {
    candidateId: { type: 'string' },
    isApproved: { type: 'boolean' },
    hypeScore: { type: 'number', description: '0.0 (safe) to 1.0 (clickbait hype)' },
    technicalDepthScore: { type: 'number', description: '0.0 (shallow) to 1.0 (rigorous)' },
    educationalValueScore: { type: 'number' },
    careerRelevanceScore: { type: 'number' },
    rejectionReason: { type: 'string', nullable: true },
    finalPromptWarsPayload: {
      type: 'object',
      properties: {
        currentReelReference: { type: 'string' },
        interestDetected: { type: 'string' },
        whyEvidence: { type: 'string' },
        recommendedTechReel: { type: 'string' },
        category: { type: 'string' },
        whyThisRecommendation: { type: 'string' },
        difficulty: { type: 'string', enum: ['Beginner', 'Intermediate', 'Advanced'] },
        confidence: { type: 'string', enum: ['High', 'Medium', 'Low'] }
      },
      required: ['currentReelReference', 'interestDetected', 'whyEvidence', 'recommendedTechReel', 'category', 'whyThisRecommendation', 'difficulty', 'confidence']
    }
  },
  required: ['candidateId', 'isApproved', 'hypeScore', 'technicalDepthScore', 'educationalValueScore', 'careerRelevanceScore', 'finalPromptWarsPayload']
};
```

---

## 6. API Architecture & Endpoint Contracts

All API endpoints are hosted on Google Cloud Run and documented below:

### 6.1 `GET /api/reels/feed`
* **Description:** Retrieves the simulated reel feed with initial metadata.
* **Query Params:** `limit?: number`, `preset?: 'trap_scenario' | 'general'`
* **Response:** `200 OK` $\rightarrow$ `{ reels: ReelMetadata[] }`

### 6.2 `POST /api/interactions/record`
* **Description:** Records user interaction telemetry (watch duration, like, save, rewatch, skip).
* **Payload:**
  ```json
  {
    "sessionId": "sess_abc123",
    "reelId": "reel_java_leak_01",
    "action": "LIKE",
    "watchTimeSeconds": 28,
    "totalDurationSeconds": 30,
    "didRewatch": true
  }
  ```
* **Response:** `201 Created` $\rightarrow$ `{ success: true, interactionId: "int_987" }`

### 6.3 `POST /api/pipeline/analyze`
* **Description:** Triggers the end-to-end 4-stage Agentic Pipeline for a given session.
* **Payload:**
  ```json
  {
    "sessionId": "sess_abc123",
    "triggerReelId": "reel_laptop_comp_04"
  }
  ```
* **Response:** `200 OK` $\rightarrow$ Complete `PipelineExecutionResult` including the official Prompt Wars formatted object, interest graph nodes/edges, and intermediate agent reasoning traces.

### 6.4 `GET /api/sessions/:sessionId/graph`
* **Description:** Returns the dynamic interest graph topology for visual rendering.
* **Response:** `200 OK` $\rightarrow$ `{ nodes: GraphNode[], edges: GraphEdge[] }`

---

## 7. Folder Structure & Modular Organization

```text
/m:/Google ReelMind
├── docs/
│   ├── 01-PRD.md
│   ├── 02-TRD.md
│   ├── 03-APP-FLOW.md
│   ├── 04-UI-UX-DESIGN-BRIEF.md
│   ├── 05-BACKEND-SCHEMA.md
│   └── 06-IMPLEMENTATION-PLAN.md
├── src/
│   ├── app/                              # Angular 18/19 Frontend Application
│   │   ├── core/                         # Singleton services, API clients, guards
│   │   │   ├── services/
│   │   │   │   ├── api.service.ts
│   │   │   │   ├── session.service.ts
│   │   │   │   └── reel-source.service.ts
│   │   │   └── models/                   # Shared TypeScript models
│   │   │       ├── reel.model.ts
│   │   │       ├── interaction.model.ts
│   │   │       ├── agent-output.model.ts
│   │   │       └── graph.model.ts
│   │   ├── features/                     # Feature modules / standalone views
│   │   │   ├── feed/                     # Reel scrolling & interaction interface
│   │   │   │   ├── feed.component.ts
│   │   │   │   └── reel-card.component.ts
│   │   │   ├── pipeline-inspector/       # Real-time agent thought stream
│   │   │   │   └── pipeline-inspector.component.ts
│   │   │   ├── interest-graph/           # Dynamic SVG/Canvas Graph visualizer
│   │   │   │   └── interest-graph.component.ts
│   │   │   └── recommendation-card/      # Official Prompt Wars output card
│   │   │       └── recommendation-card.component.ts
│   │   ├── shared/                       # Reusable UI components & Material modules
│   │   │   ├── components/
│   │   │   │   ├── header.component.ts
│   │   │   │   ├── metric-chip.component.ts
│   │   │   │   └── anti-hype-meter.component.ts
│   │   │   └── material.module.ts
│   │   ├── app.component.ts
│   │   ├── app.routes.ts
│   │   └── app.config.ts
│   ├── assets/                           # Static assets, mock thumbnails, brand icons
│   └── styles.scss                       # Material 3 Design Tokens & Google Color System
├── server/                               # Google Cloud Run Backend / Genkit Agent Services
│   ├── src/
│   │   ├── agents/                       # Specialized Gemini Agents
│   │   │   ├── reel-understanding.agent.ts
│   │   │   ├── latent-interest.agent.ts
│   │   │   ├── candidate-generator.agent.ts
│   │   │   └── anti-hype-judge.agent.ts
│   │   ├── config/                       # Firebase & Gemini API configuration
│   │   │   ├── gemini.config.ts
│   │   │   └── firestore.config.ts
│   │   ├── data/                         # Seed dataset (8 curated reels)
│   │   │   └── seed-reels.ts
│   │   ├── pipeline/                     # Agentic pipeline coordinator
│   │   │   └── recommendation.pipeline.ts
│   │   ├── routes/                       # Express / Genkit route handlers
│   │   │   ├── feed.routes.ts
│   │   │   ├── interaction.routes.ts
│   │   │   └── pipeline.routes.ts
│   │   └── server.ts                     # Main Express server entry point
│   ├── tsconfig.json
│   └── package.json
├── firestore.rules                       # Firestore Security Rules
├── firestore.indexes.json                # Firestore Composite Indexes
├── angular.json
├── package.json
└── README.md
```

---

## 8. Security, Error Handling & Observability

### 8.1 Secret Management & API Security
* `GEMINI_API_KEY` is never exposed to the client bundle. All Gemini invocations occur strictly on the Cloud Run backend service.
* Cross-Origin Resource Sharing (CORS) is restricted to the authorized Firebase Hosting / localhost origin.

### 8.2 Structured Error Handling & Fallbacks
* **Gemini Quota / Rate-Limit Fallback:** If the Gemini API experiences a 429 backoff, the pipeline uses an exponential retry strategy (3 attempts, jittered backoff) followed by a graceful deterministic fallback with explicit `Confidence: Low (Cached Heuristic)` labeling.
* **JSON Parsing Resilience:** All agent outputs are validated via Zod schemas before advancing to the next pipeline stage.

### 8.3 Google Cloud Logging Strategy
Every agent step generates structured logs sent to Cloud Logging:
```json
{
  "severity": "INFO",
  "sessionId": "sess_abc123",
  "stage": "LatentInterestInference",
  "model": "gemini-1.5-pro",
  "latencyMs": 842,
  "tokensUsed": 1420,
  "inferredInterest": "Software Engineering & Distributed Systems",
  "trapResolved": true
}
```

---
*End of Document 02 — TRD*
