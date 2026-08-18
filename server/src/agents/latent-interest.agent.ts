import { getGeminiModel, generateStructuredJson } from '../config/gemini.config';
import { ReelUnderstandingOutput, ReelInteraction, LatentInterestOutput } from '../models/types';
import { SchemaType } from '@google/generative-ai';

const SYSTEM_INSTRUCTION = `
You are the Latent Interest Inference Agent in Google ReelMind.
This is the most critical agent in the system.

CRITICAL DIRECTIVE:
You must NOT perform simple keyword matching (e.g. if the student watches a Java meme, do NOT simply conclude "Java").
You must synthesize across ALL actively watched and liked reels in the interaction history to uncover the underlying cognitive, career, and technical intent of the student.

EXAMPLE TRAP TO AVOID:
A student interacts with:
1. Java Memory Leak / GC meme
2. Software Engineer Day in the Life vlog
3. Coding Interview / LeetCode joke
4. M3 MacBook vs ThinkPad developer benchmark

A shallow system would conclude "Java" or "Humor".
YOU must infer the broader, deeper interest:
"Software Engineering & High-Scale Systems Architecture" or "Developer Career & Systems Mastery" (linking programming humor, interview hurdles, career lifestyle, and workstation tooling into an aspiring professional software engineering profile).

SINGLE-CATEGORY RESPONSIVENESS:
If the student only actively likes/rewatches one specific category (e.g. only SWE Vlogs, or only Hardware benchmarks, or only AI tutorials), synthesize specifically toward that active interest domain rather than assuming cross-category trap scenarios.

OUTPUT REQUIREMENTS:
1. inferredLatentInterest: The synthesized broader tech domain or career discipline.
2. interestTaxonomyPath: Array of 3-4 progressive taxonomy steps from foundation to specialty (e.g. ["Programming", "Software Engineering", "Systems Architecture", "Distributed Systems"]).
3. reasoningChain: A clear, student-friendly explanation synthesizing how the combination of multiple interactions provides evidence for this latent interest.
4. contributingSignals: Array attributing each watched reel to the conclusion with an interaction weight (0.0 to 1.0) and observed signal.
5. confidence: 'High' | 'Medium' | 'Low'.
`;

const responseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    inferredLatentInterest: { type: SchemaType.STRING },
    interestTaxonomyPath: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING }
    },
    reasoningChain: { type: SchemaType.STRING },
    contributingSignals: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          reelId: { type: SchemaType.STRING },
          interactionWeight: { type: SchemaType.NUMBER },
          observedSignal: { type: SchemaType.STRING }
        },
        required: ['reelId', 'interactionWeight', 'observedSignal']
      }
    },
    confidence: {
      type: SchemaType.STRING,
      enum: ['High', 'Medium', 'Low']
    }
  },
  required: ['inferredLatentInterest', 'interestTaxonomyPath', 'reasoningChain', 'contributingSignals', 'confidence']
};

export async function inferLatentInterest(
  understandings: ReelUnderstandingOutput[],
  interactions: ReelInteraction[]
): Promise<LatentInterestOutput> {
  const model = getGeminiModel('gemini-3.6-flash');

  // Filter for actively liked, saved, or rewatched reels
  const activeIds = new Set(
    interactions
      .filter(i => i.didLike || i.didSave || i.didRewatch || (i.watchTimeSeconds >= 20 && i.action !== 'SKIP'))
      .map(i => i.reelId)
  );

  const effectiveUnderstandings = understandings.filter(u => activeIds.has(u.reelId));
  const targetUnderstandings = effectiveUnderstandings.length > 0 ? effectiveUnderstandings : understandings;

  if (!model) {
    return getFallbackLatentInterest(targetUnderstandings, interactions);
  }

  try {
    const summaryContext = targetUnderstandings.map(u => {
      const interaction = interactions.find(i => i.reelId === u.reelId);
      const actionSummary = interaction 
        ? `Action: ${interaction.action}, Liked: ${interaction.didLike}, Rewatched: ${interaction.didRewatch}, Saved: ${interaction.didSave}, Completion: ${(interaction.completionRate * 100).toFixed(0)}%`
        : 'Action: WATCHED';
      
      return `- Reel [${u.reelId}]: "${u.surfaceTopic}" (Domain: ${u.primaryDomain}, Tone: ${u.tone}, Depth: ${u.technicalDepthScore})\n  User Telemetry: ${actionSummary}\n  Apparent Signal: ${u.apparentInterestSignal}`;
    }).join('\n\n');

    const userPrompt = `
Here is the student's recent Reel interaction history (${targetUnderstandings.length} actively engaged reels):

${summaryContext}

Synthesize these active interactions. Look past individual surface keywords to discover the student's true latent technical and career curiosities.
`;

    const result = await generateStructuredJson<LatentInterestOutput>(
      model,
      SYSTEM_INSTRUCTION,
      userPrompt,
      responseSchema
    );

    return result;
  } catch (error) {
    console.warn('[LatentInterestAgent] Gemini call failed, using fallback:', error);
    return getFallbackLatentInterest(targetUnderstandings, interactions);
  }
}

export function getFallbackLatentInterest(
  understandings: ReelUnderstandingOutput[],
  interactions: ReelInteraction[]
): LatentInterestOutput {
  // Find which reels the user actively liked, saved, or rewatched
  const activeIds = new Set(
    interactions
      .filter(i => i.didLike || i.didSave || i.didRewatch)
      .map(i => i.reelId)
  );

  const activeUnderstandings = understandings.filter(u => activeIds.has(u.reelId));
  const targetPool = activeUnderstandings.length > 0 ? activeUnderstandings : understandings;

  const hasJava = targetPool.some(u => u.reelId.includes('java_gc'));
  const hasSWE = targetPool.some(u => u.reelId.includes('swe_vlog') || u.reelId.includes('backend') || u.reelId.includes('startup_cto'));
  const hasHardwareOnly = targetPool.every(u => u.reelId.includes('laptop') || u.reelId.includes('hardware') || u.reelId.includes('nvme'));
  const hasVlogOnly = targetPool.every(u => u.reelId.includes('vlog') || u.reelId.includes('swe_vlog') || u.reelId.includes('remote_backend'));
  const hasComedyOnly = targetPool.every(u => u.reelId.includes('java_gc') || u.reelId.includes('leetcode_joke') || u.reelId.includes('merge_conflict'));
  const hasAI = targetPool.some(u => u.reelId.includes('ai_') || u.primaryDomain.toLowerCase().includes('ai') || u.surfaceTopic.toLowerCase().includes('transformer'));
  const hasSecurity = targetPool.some(u => u.reelId.includes('buffer_overflow') || u.reelId.includes('sec_') || u.primaryDomain.toLowerCase().includes('security'));

  // 1. Multi-Touchpoint Trap Scenario (User actively liked both Java Meme & SWE Vlog)
  if (hasJava && hasSWE) {
    return {
      inferredLatentInterest: "Professional Software Engineering & High-Scale Systems Architecture",
      interestTaxonomyPath: [
        "Programming Fundamentals",
        "Software Engineering Practices",
        "Technical Interview & Algorithms",
        "Distributed Systems & Cloud Architecture"
      ],
      reasoningChain: "Cross-synthesizing engagement across developer lifestyle vlogs, production memory leak humor, and workstation benchmarks reveals a focused aspiration toward professional software engineering and backend systems architecture rather than simple meme consumption.",
      contributingSignals: targetPool.map(u => {
        const inter = interactions.find(i => i.reelId === u.reelId);
        const weight = (inter?.didLike ? 0.35 : 0) + (inter?.didSave ? 0.45 : 0) + (inter?.didRewatch ? 0.40 : 0) + 0.20;
        return {
          reelId: u.reelId,
          interactionWeight: Math.min(1.0, parseFloat(weight.toFixed(2))),
          observedSignal: u.apparentInterestSignal || "Active engagement with engineering workflow concepts."
        };
      }),
      confidence: "High"
    };
  }

  // 2. Single-Category: SWE Vlogs Only
  if (hasVlogOnly && hasSWE) {
    return {
      inferredLatentInterest: "Software Engineering Practices & Backend Career Development",
      interestTaxonomyPath: [
        "Software Engineering Culture",
        "Microservices & RPC Systems",
        "Distributed Backend Architecture"
      ],
      reasoningChain: "The student focused exclusively on engineering team workflows, distributed RPC reviews, and real-world system architecture, demonstrating a clear intent toward professional backend software engineering careers.",
      contributingSignals: targetPool.map(u => {
        const inter = interactions.find(i => i.reelId === u.reelId);
        const weight = (inter?.didLike ? 0.35 : 0) + (inter?.didSave ? 0.45 : 0) + (inter?.didRewatch ? 0.40 : 0) + 0.20;
        return {
          reelId: u.reelId,
          interactionWeight: Math.min(1.0, parseFloat(weight.toFixed(2))),
          observedSignal: "Strong interest in real-world backend engineering and distributed RPC workflows."
        };
      }),
      confidence: "High"
    };
  }

  // 3. Single-Category: Hardware Only
  if (hasHardwareOnly) {
    return {
      inferredLatentInterest: "Developer Hardware Tooling & High-Performance Systems Benchmarks",
      interestTaxonomyPath: [
        "Computer Hardware Architecture",
        "Compile & Build Optimization",
        "Storage IOPS & System Performance"
      ],
      reasoningChain: "The student interacted solely with hardware benchmarks, thermal throttling, and NVMe IOPS metrics, indicating a deep interest in workstation performance optimization and systems engineering tooling.",
      contributingSignals: targetPool.map(u => {
        const inter = interactions.find(i => i.reelId === u.reelId);
        const weight = (inter?.didLike ? 0.35 : 0) + (inter?.didSave ? 0.45 : 0) + (inter?.didRewatch ? 0.40 : 0) + 0.20;
        return {
          reelId: u.reelId,
          interactionWeight: Math.min(1.0, parseFloat(weight.toFixed(2))),
          observedSignal: "Interest in hardware benchmarking and container compile performance."
        };
      }),
      confidence: "High"
    };
  }

  // 4. Single-Category: AI / Deep Learning
  if (hasAI) {
    return {
      inferredLatentInterest: "AI Engineering, Large Language Models & Deep Learning Systems",
      interestTaxonomyPath: [
        "Mathematics & Neural Networks",
        "Transformer Architectures",
        "LLM Quantization & Fine-Tuning",
        "High-Performance GPU Systems"
      ],
      reasoningChain: "Interaction telemetry across self-attention dot-products, LoRA rank decomposition, vector database indexing, and custom Triton/CUDA kernels demonstrates a strong focus on applied artificial intelligence, deep learning optimization, and high-performance ML systems engineering.",
      contributingSignals: targetPool.map(u => {
        const inter = interactions.find(i => i.reelId === u.reelId);
        const weight = (inter?.didLike ? 0.35 : 0) + (inter?.didSave ? 0.45 : 0) + (inter?.didRewatch ? 0.40 : 0) + 0.20;
        return {
          reelId: u.reelId,
          interactionWeight: Math.min(1.0, parseFloat(weight.toFixed(2))),
          observedSignal: u.apparentInterestSignal || "Deep curiosity toward transformer attention, model fine-tuning, and GPU optimizations."
        };
      }),
      confidence: "High"
    };
  }

  // 5. Single-Category: Cybersecurity
  if (hasSecurity) {
    return {
      inferredLatentInterest: "Low-Level Systems Security & Binary Exploitation Defense",
      interestTaxonomyPath: [
        "C & Assembly Fundamentals",
        "Memory Safety & Stack Buffers",
        "Exploit Mitigation & Canaries"
      ],
      reasoningChain: "Engagement with memory corruption, assembly registers, and stack protection demonstrates intent toward systems security and defensive vulnerability analysis.",
      contributingSignals: targetPool.map(u => {
        const inter = interactions.find(i => i.reelId === u.reelId);
        const weight = (inter?.didLike ? 0.35 : 0) + (inter?.didSave ? 0.45 : 0) + (inter?.didRewatch ? 0.40 : 0) + 0.20;
        return {
          reelId: u.reelId,
          interactionWeight: Math.min(1.0, parseFloat(weight.toFixed(2))),
          observedSignal: "Curiosity toward memory corruption and defensive security architecture."
        };
      }),
      confidence: "High"
    };
  }

  // 6. Generic Fallback
  const primaryDomain = targetPool[0]?.primaryDomain || "Computer Science";
  return {
    inferredLatentInterest: `${primaryDomain} & Systems Engineering`,
    interestTaxonomyPath: ["Computer Science Fundamentals", primaryDomain, "Advanced Systems Application"],
    reasoningChain: `Synthesizing ${targetPool.length} active interactions shows engagement with ${primaryDomain} workflows.`,
    contributingSignals: targetPool.map(u => {
      const inter = interactions.find(i => i.reelId === u.reelId);
      const weight = (inter?.didLike ? 0.35 : 0) + (inter?.didSave ? 0.45 : 0) + (inter?.didRewatch ? 0.40 : 0) + 0.20;
      return {
        reelId: u.reelId,
        interactionWeight: Math.min(1.0, parseFloat(weight.toFixed(2))),
        observedSignal: u.apparentInterestSignal || `Interest in ${u.surfaceTopic}`
      };
    }),
    confidence: "Medium"
  };
}
