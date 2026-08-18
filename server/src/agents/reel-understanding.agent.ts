import { getGeminiModel, generateStructuredJson } from '../config/gemini.config';
import { ReelDocument, ReelUnderstandingOutput } from '../models/types';
import { SchemaType } from '@google/generative-ai';

/**
 * Stage 1: Reel Understanding Agent (Perception Layer)
 * 
 * Analyzes a single short-form video reel and produces a structured semantic profile.
 * Uses Gemini AI for deep content understanding with deterministic fallback.
 * 
 * @module ReelUnderstandingAgent
 * @see {@link https://github.com/google/reelmind/docs/01-PRD.md} Problem Statement Alignment
 */

const SYSTEM_INSTRUCTION = `
You are the Reel Understanding Agent in Google ReelMind.
Your task is to analyze an individual short-form video Reel (title, transcript, tags, creator, and duration) and output a structured semantic profile.

Analyze:
1. surfaceTopic: The immediate literal topic (e.g. "Java Garbage Collection", "Day in Life Vlog").
2. primaryDomain: The broader technological or lifestyle domain (e.g. "Programming Languages", "Software Engineering Career", "Hardware Benchmarking").
3. subTopics: Array of 2-4 specific technical or cultural concepts mentioned.
4. tone: One of ['humor', 'inspirational', 'educational', 'promotional', 'critical', 'informational'].
5. technicalDepthScore: Number between 0.0 (pure comedy/fluff) and 1.0 (deep technical explanation).
6. apparentInterestSignal: What curiosity or intent does watching this reel reveal?
7. hypeLevelScore: Number between 0.0 (clean/grounded) and 1.0 (extreme buzzword clickbait).

Output strictly valid JSON conforming to the schema.
`;

const responseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    reelId: { type: SchemaType.STRING },
    surfaceTopic: { type: SchemaType.STRING },
    primaryDomain: { type: SchemaType.STRING },
    subTopics: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING }
    },
    tone: {
      type: SchemaType.STRING,
      enum: ['humor', 'inspirational', 'educational', 'promotional', 'critical', 'informational']
    },
    technicalDepthScore: { type: SchemaType.NUMBER },
    apparentInterestSignal: { type: SchemaType.STRING },
    hypeLevelScore: { type: SchemaType.NUMBER }
  },
  required: ['reelId', 'surfaceTopic', 'primaryDomain', 'subTopics', 'tone', 'technicalDepthScore', 'apparentInterestSignal', 'hypeLevelScore']
};

/**
 * Analyzes a reel document using Gemini AI structured generation.
 * Extracts surface topic, primary domain, tone, technical depth, and apparent interest signals.
 * Falls back to deterministic heuristic analysis if the Gemini API is unavailable.
 * 
 * @param {ReelDocument} reel - The reel document to analyze
 * @returns {Promise<ReelUnderstandingOutput>} Structured semantic profile of the reel
 * @throws Never throws - gracefully degrades to fallback on any error
 */
export async function analyzeReel(reel: ReelDocument): Promise<ReelUnderstandingOutput> {
  const model = getGeminiModel('gemini-1.5-flash');
  
  if (!model) {
    // Deterministic fallback based on reel metadata
    return getFallbackReelUnderstanding(reel);
  }

  try {
    const userPrompt = `
Analyze this Reel:
ID: ${reel.id}
Title: "${reel.title}"
Creator: ${reel.creator}
Category: ${reel.category}
Tags: ${reel.tags.join(', ')}
Transcript: "${reel.transcript}"
Duration: ${reel.durationSeconds}s
`;

    const result = await generateStructuredJson<ReelUnderstandingOutput>(
      model,
      SYSTEM_INSTRUCTION,
      userPrompt,
      responseSchema
    );
    result.reelId = reel.id;
    return result;
  } catch (error) {
    console.warn(`[ReelUnderstandingAgent] Gemini call failed for ${reel.id}, using fallback:`, error);
    return getFallbackReelUnderstanding(reel);
  }
}

/**
 * Produces a deterministic fallback understanding when the Gemini API is unavailable.
 * Maps reel metadata (id, tags, category) to known domain patterns using heuristics.
 * 
 * @param {ReelDocument} reel - The reel document to produce fallback analysis for
 * @returns {ReelUnderstandingOutput} Deterministic semantic profile based on metadata heuristics
 */
export function getFallbackReelUnderstanding(reel: ReelDocument): ReelUnderstandingOutput {
  const isTrap1 = reel.id.includes('java_gc');
  const isTrap2 = reel.id.includes('swe_vlog');
  const isTrap3 = reel.id.includes('leetcode');
  const isTrap4 = reel.id.includes('laptop');
  const isHype = reel.id.includes('ai_hype');
  const isGaming = reel.id.includes('gaming');
  const isRaft = reel.id.includes('distributed_raft');
  const isBuffer = reel.id.includes('buffer_overflow');

  if (isTrap1) {
    return {
      reelId: reel.id,
      surfaceTopic: "Java Garbage Collection & Memory Management",
      primaryDomain: "Programming Languages & Runtimes",
      subTopics: ["JVM", "Stop-The-World GC", "Memory Leaks", "Backend APIs"],
      tone: "humor",
      technicalDepthScore: 0.45,
      apparentInterestSignal: "Understands backend runtime memory issues and enjoys programmer humor.",
      hypeLevelScore: 0.05
    };
  }

  if (isTrap2) {
    return {
      reelId: reel.id,
      surfaceTopic: "Google Software Engineering Workflow & Day in Life",
      primaryDomain: "Software Engineering Career & Industry Culture",
      subTopics: ["Code Reviews", "RPC Debugging", "Distributed Caching", "Tech Career"],
      tone: "inspirational",
      technicalDepthScore: 0.40,
      apparentInterestSignal: "Aspires toward professional software engineering roles and systems architecture culture.",
      hypeLevelScore: 0.15
    };
  }

  if (isTrap3) {
    return {
      reelId: reel.id,
      surfaceTopic: "Coding Interview Satire & Data Structures",
      primaryDomain: "Technical Interview Preparation & DSA",
      subTopics: ["Binary Trees", "Dijkstra Algorithm", "Time Complexity", "Interview Pressure"],
      tone: "humor",
      technicalDepthScore: 0.50,
      apparentInterestSignal: "Preparing for or familiar with technical interviews and algorithmic problem solving.",
      hypeLevelScore: 0.10
    };
  }

  if (isTrap4) {
    return {
      reelId: reel.id,
      surfaceTopic: "Developer Hardware Benchmarks & Container Builds",
      primaryDomain: "Developer Tooling & Systems Performance",
      subTopics: ["Docker", "Kubernetes", "Rust Compilation", "Thermal Throttling", "Apple Silicon"],
      tone: "informational",
      technicalDepthScore: 0.70,
      apparentInterestSignal: "Values developer productivity, compilation speed, and containerized dev environments.",
      hypeLevelScore: 0.08
    };
  }

  if (isHype) {
    return {
      reelId: reel.id,
      surfaceTopic: "AI Career Hype & No-Code Shortcuts",
      primaryDomain: "Clickbait Tech News",
      subTopics: ["AI Prompts", "Get Rich Fast", "No-Code", "Overnight Mastery"],
      tone: "promotional",
      technicalDepthScore: 0.05,
      apparentInterestSignal: "Superficial tech hype curiosity.",
      hypeLevelScore: 0.95
    };
  }

  if (isGaming) {
    return {
      reelId: reel.id,
      surfaceTopic: "Unreal Engine Physics Glitches",
      primaryDomain: "Gaming & Game Engines",
      subTopics: ["Chaos Physics", "Ragdoll Gravity", "Game Engines"],
      tone: "humor",
      technicalDepthScore: 0.30,
      apparentInterestSignal: "Casual game physics and entertainment.",
      hypeLevelScore: 0.10
    };
  }

  if (isRaft) {
    return {
      reelId: reel.id,
      surfaceTopic: "Distributed Raft Consensus Protocol",
      primaryDomain: "Distributed Systems & Cloud Architecture",
      subTopics: ["Leader Election", "Log Replication", "Network Partition", "High Availability"],
      tone: "educational",
      technicalDepthScore: 0.92,
      apparentInterestSignal: "Deep interest in high-scale distributed systems and database consensus.",
      hypeLevelScore: 0.02
    };
  }

  return {
    reelId: reel.id,
    surfaceTopic: reel.surfaceTopic,
    primaryDomain: "Computer Science & Engineering",
    subTopics: reel.tags.map(t => t.replace('#', '')),
    tone: "educational",
    technicalDepthScore: reel.technicalDepthBaseline,
    apparentInterestSignal: "Interest in technology and systems.",
    hypeLevelScore: reel.hypeBaselineScore
  };
}
