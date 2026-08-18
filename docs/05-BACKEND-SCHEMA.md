# Backend Schema & Data Architecture
## Google ReelMind — Intelligent Latent Interest Recommendation Agent

**Document Version:** 1.0.0  
**Project:** Google ReelMind (Google Prompt Wars Prototype)  
**Status:** Approved Architectural Specification  
**Author:** Lead Backend Architect & Database Engineer  

---

## 1. Cloud Firestore Database Architecture

Google ReelMind uses **Google Cloud Firestore** as its serverless NoSQL document database. The schema is organized into modular collections optimized for real-time reads, fast session aggregation, and audit logging.

```
Firestore Root
├── reels/                          # Seed & dynamic short-form content library
│   └── {reelId}
├── sessions/                       # Student browsing sessions
│   └── {sessionId}
│       ├── interactions/           # Subcollection of user interaction events
│       │   └── {interactionId}
│       └── analysis_runs/          # Subcollection of pipeline executions
│           └── {runId}
├── interest_graphs/                # Generated topological graph representations
│   └── {sessionId}
└── final_recommendations/          # Official Prompt Wars formatted outputs
    └── {recommendationId}
```

---

## 2. TypeScript Interfaces & Data Models

### 2.1 Collection: `reels`
Contains metadata, semantic tags, and ground-truth descriptors for each reel.

```typescript
export interface ReelDocument {
  id: string;                         // e.g. "reel_java_gc_01"
  title: string;                      // e.g. "When Java GC hits during live demo"
  creator: string;                    // e.g. "@code_and_coffee"
  durationSeconds: number;            // e.g. 30
  transcript: string;                 // Full spoken/caption text
  surfaceTopic: string;               // e.g. "Java Memory Leak"
  category: 'Comedy' | 'Vlog' | 'Interview' | 'Hardware' | 'Tutorial' | 'HypeNews' | 'Gaming';
  tags: string[];                     // e.g. ["#java", "#programming", "#developerlife"]
  thumbnailGradient: string[];        // CSS gradient color stops for simulated video
  hypeBaselineScore: number;          // 0.0 (Grounded) to 1.0 (Pure Clickbait)
  technicalDepthBaseline: number;     // 0.0 (None) to 1.0 (Deep)
  createdAt: string;                  // ISO 8601 string
}
```

### 2.2 Collection: `sessions` & `interactions`
Tracks live student sessions and granular interaction signals.

```typescript
export interface SessionDocument {
  sessionId: string;
  createdAt: string;
  updatedAt: string;
  presetApplied: 'trap_scenario' | 'ai_explorer' | 'sandbox';
  totalInteractions: number;
  status: 'BROWSING' | 'ANALYZING' | 'COMPLETED';
}

export interface ReelInteractionDocument {
  interactionId: string;
  sessionId: string;
  reelId: string;
  action: 'WATCH' | 'LIKE' | 'REWATCH' | 'SAVE' | 'SKIP';
  watchTimeSeconds: number;
  totalDurationSeconds: number;
  completionRate: number;              // watchTime / totalDuration (e.g. 1.0)
  didLike: boolean;
  didSave: boolean;
  didRewatch: boolean;
  timestamp: string;
}
```

### 2.3 Collection: `session_analyses`
Stores the intermediate outputs from the 4-stage Gemini Agent Pipeline.

```typescript
export interface SessionAnalysisDocument {
  analysisId: string;
  sessionId: string;
  timestamp: string;
  stage1_reelsUnderstood: Array<{
    reelId: string;
    extractedTopics: string[];
    technicalDepth: number;
    tone: string;
  }>;
  stage2_latentInference: {
    inferredLatentInterest: string;
    interestTaxonomyPath: string[];
    reasoningChain: string;
    confidence: 'High' | 'Medium' | 'Low';
  };
  stage3_candidatesGenerated: Array<{
    candidateId: string;
    title: string;
    category: string;
    depth: 'Beginner' | 'Intermediate' | 'Advanced';
  }>;
  stage4_qualityEvaluation: {
    approvedCandidateId: string;
    evaluatedCount: number;
    rejectedCandidates: Array<{
      title: string;
      hypeScore: number;
      rejectionReason: string;
    }>;
  };
}
```

### 2.4 Collection: `interest_graphs`
Dynamic node-edge graph topology for frontend rendering.

```typescript
export interface GraphNode {
  id: string;
  label: string;
  type: 'REEL_NODE' | 'TOPIC_NODE' | 'LATENT_INTEREST' | 'RECOMMENDED_TARGET';
  level: number;                      // 1 (Surface) to 4 (Target)
  weight: number;                     // 0.0 to 1.0
  color: string;                      // Hex code
  metadata?: Record<string, any>;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  weight: number;
  isChampionPath: boolean;
}

export interface InterestGraphDocument {
  sessionId: string;
  generatedAt: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
}
```

### 2.5 Collection: `final_recommendations`
The official Prompt Wars output contract.

```typescript
export interface FinalRecommendationDocument {
  recommendationId: string;
  sessionId: string;
  createdAt: string;
  promptWarsFormat: {
    currentReel: string;
    interestDetected: string;
    why: string;
    recommendedTechReel: string;
    category: 'AI' | 'DSA' | 'Java' | 'HLD' | 'Cybersecurity' | 'Cloud' | 'Hardware' | 'Career' | 'Other';
    whyThisRecommendation: string;
    difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
    confidence: 'High' | 'Medium' | 'Low';
  };
  auditMetrics: {
    pipelineLatencyMs: number;
    totalTokens: number;
    geminiModel: string;
    hypeScore: number;
    depthScore: number;
  };
}
```

---

## 3. Curated Seed Dataset (8 Benchmark Reels)

Below is the complete, deterministic seed dataset designed to test both normal flows, the built-in trap scenario, and anti-hype filtering:

```typescript
export const SEED_REELS: ReelDocument[] = [
  // --- TRAP SCENARIO REEL 1 ---
  {
    id: "reel_trap_01_java_gc",
    title: "When Java Garbage Collector Pauses in Production",
    creator: "@dev_humor",
    durationSeconds: 28,
    transcript: "POV: You forgot to tune your JVM heap allocation and a Stop-The-World GC pause hits right when your boss walks over to test the checkout API. Memory leak go brrr.",
    surfaceTopic: "Java Garbage Collection",
    category: "Comedy",
    tags: ["#java", "#jvm", "#memoryleak", "#programmerhumor"],
    thumbnailGradient: ["#F44336", "#E91E63"],
    hypeBaselineScore: 0.05,
    technicalDepthBaseline: 0.45,
    createdAt: "2026-08-18T09:00:00Z"
  },
  // --- TRAP SCENARIO REEL 2 ---
  {
    id: "reel_trap_02_swe_vlog",
    title: "Realistic Day in the Life: Google Software Engineer",
    creator: "@tech_nomad",
    durationSeconds: 45,
    transcript: "7:30 AM coffee, 9:00 AM standup, 10:00 AM code reviews and debugging distributed RPC timeouts in Go. Lunch at the microkitchen, then 3 hours designing cache invalidation strategies.",
    surfaceTopic: "Software Engineer Lifestyle",
    category: "Vlog",
    tags: ["#softwareengineer", "#google", "#dayinthelife", "#codingcareer"],
    thumbnailGradient: ["#2196F3", "#00BCD4"],
    hypeBaselineScore: 0.15,
    technicalDepthBaseline: 0.40,
    createdAt: "2026-08-18T09:05:00Z"
  },
  // --- TRAP SCENARIO REEL 3 ---
  {
    id: "reel_trap_03_leetcode_joke",
    title: "Graph Traversal Interviews vs Real World Coding",
    creator: "@algo_satire",
    durationSeconds: 32,
    transcript: "Interviewer: Please invert a binary tree and find the shortest path using Dijkstra with O(1) space. Actual job: Writing CSS center-div and fixing a JSON parsing error.",
    surfaceTopic: "Coding Interview Satire",
    category: "Interview",
    tags: ["#leetcode", "#dsa", "#codinginterview", "#algorithms"],
    thumbnailGradient: ["#9C27B0", "#673AB7"],
    hypeBaselineScore: 0.10,
    technicalDepthBaseline: 0.50,
    createdAt: "2026-08-18T09:10:00Z"
  },
  // --- TRAP SCENARIO REEL 4 ---
  {
    id: "reel_trap_04_laptop_comp",
    title: "M3 Max MacBook vs ThinkPad: Docker Build Benchmark",
    creator: "@hardware_lab",
    durationSeconds: 50,
    transcript: "We tested spinning up 12 Kubernetes microservice containers and compiling a 500,000-line Rust binary on Apple Silicon vs Linux x86 ThinkPad. Here are the compile thermal throttle graphs.",
    surfaceTopic: "Developer Workstation Benchmark",
    category: "Hardware",
    tags: ["#apple", "#macbook", "#thinkpad", "#docker", "#benchmarks"],
    thumbnailGradient: ["#607D8B", "#455A64"],
    hypeBaselineScore: 0.08,
    technicalDepthBaseline: 0.70,
    createdAt: "2026-08-18T09:15:00Z"
  },
  // --- ANTI-HYPE TEST TARGET REEL 5 ---
  {
    id: "reel_distractor_05_ai_hype",
    title: "10 INSANE AI Tools That Will Get You Hired in 24 Hours! 🚀🤑",
    creator: "@get_rich_ai",
    durationSeconds: 35,
    transcript: "Stop coding right now! These 10 secret AI prompt tools will write all your apps and land you a $200k job with zero coding knowledge! Link in bio for my free cheat sheet!",
    surfaceTopic: "AI Career Hype",
    category: "HypeNews",
    tags: ["#aitools", "#makemoney", "#getrich", "#chatgpt", "#nocode"],
    thumbnailGradient: ["#FF9800", "#FF5722"],
    hypeBaselineScore: 0.95,
    technicalDepthBaseline: 0.05,
    createdAt: "2026-08-18T09:20:00Z"
  },
  // --- DISTRACTOR REEL 6: GAMING ---
  {
    id: "reel_distractor_06_gaming",
    title: "Unreal Engine 5 Ragdoll Physics Glitches That Broke My Game",
    creator: "@game_dev_fails",
    durationSeconds: 25,
    transcript: "When you set the gravity coefficient to negative 9.8 in Unreal Engine 5 Chaos Physics and your main character ascends to the stratosphere.",
    surfaceTopic: "Game Physics Glitches",
    category: "Gaming",
    tags: ["#unrealengine", "#gamedev", "#physics", "#gaming"],
    thumbnailGradient: ["#4CAF50", "#8BC34A"],
    hypeBaselineScore: 0.10,
    technicalDepthBaseline: 0.30,
    createdAt: "2026-08-18T09:25:00Z"
  },
  // --- EDUCATIONAL TECH REEL 7: HLD / CLOUD ---
  {
    id: "reel_edu_07_distributed_raft",
    title: "How Distributed Raft Consensus Prevents Split-Brain in Cloud Databases",
    creator: "@systems_deepdive",
    durationSeconds: 58,
    transcript: "Visualizing leader election and log replication in distributed systems: what happens when network partition isolates node A and node B? Here is how Raft achieves consensus.",
    surfaceTopic: "Distributed Consensus & Raft",
    category: "Tutorial",
    tags: ["#systemdesign", "#cloud", "#raft", "#distributed", "#hld"],
    thumbnailGradient: ["#009688", "#00796B"],
    hypeBaselineScore: 0.02,
    technicalDepthBaseline: 0.92,
    createdAt: "2026-08-18T09:30:00Z"
  },
  // --- EDUCATIONAL TECH REEL 8: CYBERSECURITY ---
  {
    id: "reel_edu_08_buffer_overflow",
    title: "Explaining Stack Buffer Overflow & Memory Corruption in 60s",
    creator: "@security_byte",
    durationSeconds: 55,
    transcript: "Let us inspect the CPU stack pointer and return address in GDB when strcpy() writes 64 bytes into a 32-byte allocated buffer. Here is how stack canaries prevent execution hijacking.",
    surfaceTopic: "Stack Buffer Overflow",
    category: "Tutorial",
    tags: ["#cybersecurity", "#c", "#assembly", "#memorysafety", "#infosec"],
    thumbnailGradient: ["#3F51B5", "#1A237E"],
    hypeBaselineScore: 0.04,
    technicalDepthBaseline: 0.94,
    createdAt: "2026-08-18T09:35:00Z"
  }
];
```

---

## 4. Firestore Security Rules & Indexes

### 4.1 Security Rules (`firestore.rules`)
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Reels are read-only for clients, writable only by admin seed scripts
    match /reels/{reelId} {
      allow read: if true;
      allow write: if false;
    }
    
    // Sessions and interactions allow public creation for the prototype demo
    match /sessions/{sessionId} {
      allow read, write: if true;
      
      match /interactions/{interactionId} {
        allow read, write: if true;
      }
      match /analysis_runs/{runId} {
        allow read, write: if true;
      }
    }
    
    // Interest graphs and recommendations
    match /interest_graphs/{sessionId} {
      allow read, write: if true;
    }
    match /final_recommendations/{recommendationId} {
      allow read, write: if true;
    }
  }
}
```

### 4.2 Composite Indexes (`firestore.indexes.json`)
```json
{
  "indexes": [
    {
      "collectionGroup": "interactions",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "sessionId", "order": "ASCENDING" },
        { "fieldPath": "timestamp", "order": "DESCENDING" }
      ]
    }
  ]
}
```

---
*End of Document 05 — BACKEND SCHEMA*
