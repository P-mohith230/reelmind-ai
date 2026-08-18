import { ReelDocument } from '../models/types';

export const SEED_REELS: ReelDocument[] = [
  // ===================== 1. VLOGS & CAREER =====================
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
  {
    id: "reel_vlog_02_remote_backend",
    title: "Remote Backend Lead: Async Architecture & Go RFC Reviews",
    creator: "@backend_architect",
    durationSeconds: 50,
    transcript: "Morning coffee while reviewing architecture RFCs for event-driven microservices. Designing idempotent webhook workers with Kafka and Redis distributed locks.",
    surfaceTopic: "Remote Backend Engineering",
    category: "Vlog",
    tags: ["#backend", "#golang", "#microservices", "#remoteengineer"],
    thumbnailGradient: ["#0284C7", "#0EA5E9"],
    hypeBaselineScore: 0.10,
    technicalDepthBaseline: 0.75,
    createdAt: "2026-08-18T09:06:00Z"
  },
  {
    id: "reel_vlog_03_startup_cto",
    title: "Junior Dev to Startup CTO: Production Architecture Lessons",
    creator: "@scale_founder",
    durationSeconds: 48,
    transcript: "What they never teach you about scaling: how database connection pool exhaustion took down our production API, and how we rebuilt with connection pooling.",
    surfaceTopic: "Startup Tech Leadership",
    category: "Vlog",
    tags: ["#cto", "#systemdesign", "#scalability", "#startups"],
    thumbnailGradient: ["#3B82F6", "#1D4ED8"],
    hypeBaselineScore: 0.12,
    technicalDepthBaseline: 0.68,
    createdAt: "2026-08-18T09:07:00Z"
  },

  // ===================== 2. COMEDY & SATIRE =====================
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
  {
    id: "reel_trap_03_leetcode_joke",
    title: "Graph Traversal Interviews vs Real World Coding",
    creator: "@algo_satire",
    durationSeconds: 32,
    transcript: "Interviewer: Please invert a binary tree and find the shortest path using Dijkstra with O(1) space. Actual job: Writing CSS center-div and fixing a JSON parsing error in a React component.",
    surfaceTopic: "Coding Interview Satire",
    category: "Interview",
    tags: ["#leetcode", "#dsa", "#codinginterview", "#algorithms"],
    thumbnailGradient: ["#9C27B0", "#673AB7"],
    hypeBaselineScore: 0.10,
    technicalDepthBaseline: 0.50,
    createdAt: "2026-08-18T09:10:00Z"
  },
  {
    id: "reel_comedy_03_merge_conflict",
    title: "Resolving a 400-File Git Merge Conflict on Friday 5 PM",
    creator: "@git_chaos",
    durationSeconds: 30,
    transcript: "When two engineers refactor the entire monorepo simultaneously and git rebase asks you to resolve 842 merge conflicts. HEAD vs Incoming changes.",
    surfaceTopic: "Git Merge Conflicts",
    category: "Comedy",
    tags: ["#git", "#developerlife", "#monorepo", "#programmerhumor"],
    thumbnailGradient: ["#EF4444", "#DC2626"],
    hypeBaselineScore: 0.08,
    technicalDepthBaseline: 0.35,
    createdAt: "2026-08-18T09:12:00Z"
  },

  // ===================== 3. HARDWARE & BENCHMARKS =====================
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
  {
    id: "reel_hardware_02_nvme_raid",
    title: "PCIe Gen 5 NVMe SSD RAID: 14GB/s Database Read Speeds",
    creator: "@storage_bench",
    durationSeconds: 46,
    transcript: "Testing Postgres index scans and IOPS throughput across 4x Gen 5 NVMe drives in RAID 0. Eliminating disk I/O bottlenecks in large-scale relational databases.",
    surfaceTopic: "NVMe Storage & Database IOPS",
    category: "Hardware",
    tags: ["#hardware", "#storage", "#nvme", "#postgres", "#iops"],
    thumbnailGradient: ["#64748B", "#334155"],
    hypeBaselineScore: 0.06,
    technicalDepthBaseline: 0.82,
    createdAt: "2026-08-18T09:16:00Z"
  },

  // ===================== 4. CLOUD & DISTRIBUTED SYSTEMS =====================
  {
    id: "reel_edu_07_distributed_raft",
    title: "How Distributed Raft Consensus Prevents Split-Brain in Cloud Databases",
    creator: "@systems_deepdive",
    durationSeconds: 58,
    transcript: "Visualizing leader election and log replication in distributed systems: what happens when network partition isolates node A and node B? Here is how Raft achieves quorum consensus.",
    surfaceTopic: "Distributed Consensus & Raft",
    category: "Tutorial",
    tags: ["#systemdesign", "#cloud", "#raft", "#distributed", "#hld"],
    thumbnailGradient: ["#009688", "#00796B"],
    hypeBaselineScore: 0.02,
    technicalDepthBaseline: 0.92,
    createdAt: "2026-08-18T09:30:00Z"
  },
  {
    id: "reel_systems_02_kafka_partitioning",
    title: "Kafka Partition Rebalancing: Zero-Downtime Event Streaming",
    creator: "@data_streams",
    durationSeconds: 52,
    transcript: "Understanding consumer groups, partition assignment strategies (Range, Sticky, Cooperative Sticky), and how to avoid stop-the-world rebalance storms in Kafka.",
    surfaceTopic: "Kafka Partitioning & Event Streaming",
    category: "Tutorial",
    tags: ["#kafka", "#streaming", "#eventdriven", "#distributed", "#cloud"],
    thumbnailGradient: ["#059669", "#047857"],
    hypeBaselineScore: 0.03,
    technicalDepthBaseline: 0.88,
    createdAt: "2026-08-18T09:32:00Z"
  },

  // ===================== 5. AI & MACHINE LEARNING =====================
  {
    id: "reel_ai_01_transformer_attention",
    title: "How Self-Attention Computes Query-Key Dot Products",
    creator: "@deep_ai_lab",
    durationSeconds: 52,
    transcript: "Visualizing the scaled dot-product attention formula QK^T / sqrt(d_k) in Transformers. How attention masks prevent lookahead in causal decoder-only LLM architectures.",
    surfaceTopic: "Transformer Attention Mechanism",
    category: "Tutorial",
    tags: ["#ai", "#transformers", "#deeplearning", "#neuralnetworks", "#llm"],
    thumbnailGradient: ["#673AB7", "#512DA8"],
    hypeBaselineScore: 0.03,
    technicalDepthBaseline: 0.90,
    createdAt: "2026-08-18T09:18:00Z"
  },
  {
    id: "reel_ai_02_lora_finetuning",
    title: "LoRA vs Full Fine-Tuning: Rank Decomposition on 24GB VRAM",
    creator: "@ml_engineer",
    durationSeconds: 48,
    transcript: "Why freeze 70 billion parameters when you can decompose weight updates into low-rank matrices A and B? How QLoRA 4-bit quantization fits large models on consumer GPUs.",
    surfaceTopic: "LoRA Fine-Tuning & Quantization",
    category: "Tutorial",
    tags: ["#lora", "#finetuning", "#quantization", "#gpu", "#vram"],
    thumbnailGradient: ["#3F51B5", "#283593"],
    hypeBaselineScore: 0.05,
    technicalDepthBaseline: 0.88,
    createdAt: "2026-08-18T09:20:00Z"
  },
  {
    id: "reel_ai_03_vector_rag",
    title: "How Vector Databases Index 1536-Dimensional Embeddings with HNSW",
    creator: "@vector_search",
    durationSeconds: 46,
    transcript: "Hierarchical Navigable Small World graphs explained for vector search. Why cosine similarity cosine(u,v) outperforms Euclidean distance in dense semantic retrieval.",
    surfaceTopic: "Vector Embeddings & RAG",
    category: "Tutorial",
    tags: ["#rag", "#vectordb", "#embeddings", "#hnsw", "#cosine"],
    thumbnailGradient: ["#009688", "#00796B"],
    hypeBaselineScore: 0.04,
    technicalDepthBaseline: 0.85,
    createdAt: "2026-08-18T09:22:00Z"
  },

  // ===================== 6. CYBERSECURITY & MEMORY SAFETY =====================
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
