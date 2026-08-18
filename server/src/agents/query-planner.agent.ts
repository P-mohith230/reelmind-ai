import { getGeminiModel, generateStructuredJson } from '../config/gemini.config';
import { LatentInterestOutput, QueryPlanOutput } from '../models/types';
import { SchemaType } from '@google/generative-ai';

const SYSTEM_INSTRUCTION = `
You are the Search Intent & Query Planner Agent in Google ReelMind.
Your responsibility is to bridge the inferred latent engineering interest into 3-4 targeted YouTube Shorts search queries.

RULES:
1. Do NOT simply search the literal name of the single meme watched (e.g. if the user saw a Java meme, do NOT search "Java meme").
2. Discover adjacent, foundational technical disciplines (e.g. for Software Engineering: "system design shorts", "backend architecture tips", "distributed caching", "data structures and algorithms"; for AI: "transformer architecture shorts", "vector database rag", "llm fine tuning optimization").
3. Limit queries: Maximum 4 queries, concise (2-5 words each), append "shorts" or technical keywords where appropriate.
4. Output strictly valid JSON.
`;

const responseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    underlyingInterest: { type: SchemaType.STRING },
    searchQueries: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING }
    },
    targetCategories: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING }
    },
    searchPlanningReasoning: { type: SchemaType.STRING }
  },
  required: ['underlyingInterest', 'searchQueries', 'targetCategories', 'searchPlanningReasoning']
};

export async function planYouTubeQueries(
  latentInterest: LatentInterestOutput
): Promise<QueryPlanOutput> {
  const model = getGeminiModel('gemini-3.6-flash');

  if (!model) {
    return getFallbackQueryPlan(latentInterest);
  }

  try {
    const userPrompt = `
Inferred Latent Interest: "${latentInterest.inferredLatentInterest}"
Taxonomy Path: ${latentInterest.interestTaxonomyPath.join(' -> ')}
Reasoning Chain: "${latentInterest.reasoningChain}"

Generate 3-4 targeted YouTube search queries for discovering high-value technical learning content.
`;

    const result = await generateStructuredJson<QueryPlanOutput>(
      model,
      SYSTEM_INSTRUCTION,
      userPrompt,
      responseSchema
    );

    return result;
  } catch (error) {
    console.warn('[QueryPlannerAgent] Gemini call failed, using fallback plan:', error);
    return getFallbackQueryPlan(latentInterest);
  }
}

export function getFallbackQueryPlan(latentInterest: LatentInterestOutput): QueryPlanOutput {
  const interest = latentInterest.inferredLatentInterest.toLowerCase();

  // 1. Check AI / Deep Learning / LLMs first
  if (interest.includes('ai') || interest.includes('machine learning') || interest.includes('deep learning') || interest.includes('transformer') || interest.includes('neural')) {
    return {
      underlyingInterest: latentInterest.inferredLatentInterest,
      searchQueries: [
        "transformer architecture deep dive shorts",
        "vector database rag shorts",
        "llm fine tuning optimization",
        "cuda triton gpu kernels"
      ],
      targetCategories: ["AI", "Cloud"],
      searchPlanningReasoning: "Focus on AI engineering, transformer mechanics, vector search, and GPU systems optimization rather than generic no-code hype."
    };
  }

  // 2. Check Cybersecurity / Systems Safety
  if (interest.includes('security') || interest.includes('cyber') || interest.includes('buffer overflow') || interest.includes('exploit')) {
    return {
      underlyingInterest: latentInterest.inferredLatentInterest,
      searchQueries: [
        "memory safety buffer overflow shorts",
        "network security protocols",
        "ethical hacking fundamentals",
        "binary reverse engineering"
      ],
      targetCategories: ["Cybersecurity"],
      searchPlanningReasoning: "Focus on core low-level memory corruption, reverse engineering, and network security fundamentals."
    };
  }

  // 3. Check Software Engineering / Systems Architecture / Cloud / HLD
  if (interest.includes('software engineering') || interest.includes('systems architecture') || interest.includes('distributed') || interest.includes('backend') || interest.includes('system design')) {
    return {
      underlyingInterest: latentInterest.inferredLatentInterest,
      searchQueries: [
        "system design shorts",
        "backend engineering architecture",
        "distributed caching redis",
        "dsa interview algorithms"
      ],
      targetCategories: ["HLD", "Cloud", "DSA", "Career"],
      searchPlanningReasoning: "The multi-touchpoint interaction history indicates software engineering and systems architecture interest rather than simple Java syntax repetition."
    };
  }

  // 4. Default Computer Science progression
  return {
    underlyingInterest: latentInterest.inferredLatentInterest,
    searchQueries: [
      "software engineering principles shorts",
      "system design fundamentals",
      "computer science concepts"
    ],
    targetCategories: ["HLD", "Cloud", "Career"],
    searchPlanningReasoning: "General computer science and engineering progression."
  };
}
