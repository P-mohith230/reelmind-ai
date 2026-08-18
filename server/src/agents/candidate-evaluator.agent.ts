import { getGeminiModel, generateStructuredJson } from '../config/gemini.config';
import { 
  LatentInterestOutput, 
  YouTubeCandidate, 
  QualityEvaluationOutput, 
  PromptWarsOutput,
  RecommendationCandidate
} from '../models/types';
import { SchemaType } from '@google/generative-ai';

const SYSTEM_INSTRUCTION = `
You are the Candidate Evaluator & Anti-Hype Judge in Google ReelMind.
Your responsibility is to analyze real YouTube video candidates retrieved from the YouTube Data API, evaluate their technical rigor vs sensationalist buzzwords, map each to an official technology category, and select the Champion Recommendation.

CATEGORIES TO ASSIGN:
- AI
- DSA
- Java
- HLD (High-Level Design & Systems Architecture)
- Cybersecurity
- Cloud
- Hardware
- Career
- Other

8-FACTOR EVALUATION RUBRIC (0.0 to 1.0):
1. interestMatch: Alignment with the student's inferred latent interest.
2. educationalValue: Real computer science or engineering concepts taught.
3. technicalDepth: Substantial depth vs superficial overview.
4. credibility: Professionally/academically sound.
5. careerUsefulness: Practical industry utility.
6. novelty: Fresh perspective beyond basic beginner syntax.
7. antiHypeLevel: 1.0 - hypeScore.
8. hypeScore: 0.0 (grounded) to 1.0 (extreme buzzwords like "get rich in 24h", "no coding needed", "replace all jobs").

REJECTION RULES:
- Reject any candidate with hypeScore > 0.50.
- Reject any candidate with technicalDepth < 0.50.

OUTPUT REQUIREMENTS:
Output structured evaluations for each YouTube candidate and format the champion recommendation into the strict Prompt Wars contract.
`;

const responseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    evaluations: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          candidateId: { type: SchemaType.STRING },
          assignedCategory: {
            type: SchemaType.STRING,
            enum: ['AI', 'DSA', 'Java', 'HLD', 'Cybersecurity', 'Cloud', 'Hardware', 'Career', 'Other']
          },
          difficulty: {
            type: SchemaType.STRING,
            enum: ['Beginner', 'Intermediate', 'Advanced']
          },
          isApproved: { type: SchemaType.BOOLEAN },
          hypeScore: { type: SchemaType.NUMBER },
          technicalDepthScore: { type: SchemaType.NUMBER },
          educationalValueScore: { type: SchemaType.NUMBER },
          careerRelevanceScore: { type: SchemaType.NUMBER },
          rejectionReason: { type: SchemaType.STRING },
          proposedBridgeExplanation: { type: SchemaType.STRING },
          rubricBreakdown: {
            type: SchemaType.OBJECT,
            properties: {
              interestMatch: { type: SchemaType.NUMBER },
              educationalValue: { type: SchemaType.NUMBER },
              technicalDepth: { type: SchemaType.NUMBER },
              credibility: { type: SchemaType.NUMBER },
              careerUsefulness: { type: SchemaType.NUMBER },
              novelty: { type: SchemaType.NUMBER },
              antiHypeLevel: { type: SchemaType.NUMBER }
            },
            required: ['interestMatch', 'educationalValue', 'technicalDepth', 'credibility', 'careerUsefulness', 'novelty', 'antiHypeLevel']
          }
        },
        required: ['candidateId', 'assignedCategory', 'difficulty', 'isApproved', 'hypeScore', 'technicalDepthScore', 'educationalValueScore', 'careerRelevanceScore', 'proposedBridgeExplanation', 'rubricBreakdown']
      }
    },
    championCandidateId: { type: SchemaType.STRING },
    whyThisChampionRecommendation: { type: SchemaType.STRING }
  },
  required: ['evaluations', 'championCandidateId', 'whyThisChampionRecommendation']
};

export async function evaluateYouTubeCandidates(
  latentInterest: LatentInterestOutput,
  candidates: YouTubeCandidate[],
  currentReelReference: string
): Promise<{
  evaluations: QualityEvaluationOutput[];
  promptWarsPayload: PromptWarsOutput;
  championCandidate: YouTubeCandidate;
  recommendationCandidates: RecommendationCandidate[];
}> {
  const model = getGeminiModel('gemini-1.5-flash');

  if (!model) {
    return getFallbackYouTubeEvaluation(latentInterest, candidates, currentReelReference);
  }

  try {
    const compactCandidates = candidates.map(c => ({
      id: c.id,
      title: c.title,
      description: c.description.substring(0, 200),
      channelTitle: c.channelTitle,
      durationSeconds: c.durationSeconds,
      viewCount: c.viewCount
    }));

    const userPrompt = `
Inferred Latent Interest: "${latentInterest.inferredLatentInterest}"
Evidence Chain: "${latentInterest.reasoningChain}"
Current Trigger Reference: "${currentReelReference}"

Candidate YouTube Shorts to Evaluate (${candidates.length} videos):
${JSON.stringify(compactCandidates, null, 2)}

Audit all candidates with the 8-factor rubric. Filter out clickbait/hype. Assign the appropriate category and select the Champion.
`;

    const result = await generateStructuredJson<{
      evaluations: Array<{
        candidateId: string;
        assignedCategory: 'AI' | 'DSA' | 'Java' | 'HLD' | 'Cybersecurity' | 'Cloud' | 'Hardware' | 'Career' | 'Other';
        difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
        isApproved: boolean;
        hypeScore: number;
        technicalDepthScore: number;
        educationalValueScore: number;
        careerRelevanceScore: number;
        rejectionReason?: string;
        proposedBridgeExplanation: string;
        rubricBreakdown: {
          interestMatch: number;
          educationalValue: number;
          technicalDepth: number;
          credibility: number;
          careerUsefulness: number;
          novelty: number;
          antiHypeLevel: number;
        };
      }>;
      championCandidateId: string;
      whyThisChampionRecommendation: string;
    }>(model, SYSTEM_INSTRUCTION, userPrompt, responseSchema);

    // Compute deterministic ranking score
    const enrichedEvaluations: QualityEvaluationOutput[] = result.evaluations.map(ev => {
      const origCand = candidates.find(c => c.id === ev.candidateId) || candidates[0];
      const rb = ev.rubricBreakdown;
      const finalScore = (rb.interestMatch * 0.30) + 
                         (rb.educationalValue * 0.20) + 
                         (rb.technicalDepth * 0.15) + 
                         (rb.credibility * 0.15) + 
                         (rb.novelty * 0.10) + 
                         (rb.careerUsefulness * 0.10) - 
                         (ev.hypeScore * 0.40);

      return {
        candidateId: ev.candidateId,
        title: origCand.title,
        isApproved: ev.isApproved && ev.hypeScore <= 0.50 && ev.technicalDepthScore >= 0.50,
        hypeScore: ev.hypeScore,
        technicalDepthScore: ev.technicalDepthScore,
        educationalValueScore: ev.educationalValueScore,
        careerRelevanceScore: ev.careerRelevanceScore,
        finalScore: Math.max(0, parseFloat(finalScore.toFixed(3))),
        rejectionReason: ev.rejectionReason || (ev.hypeScore > 0.50 ? 'Excessive sensationalism and buzzwords.' : undefined),
        youtubeCandidate: origCand,
        rubricBreakdown: rb
      };
    });

    // Select Champion (highest finalScore among approved candidates)
    const approved = enrichedEvaluations.filter(e => e.isApproved).sort((a, b) => (b.finalScore || 0) - (a.finalScore || 0));
    const championEval = approved[0] || enrichedEvaluations[0];
    const championCand = candidates.find(c => c.id === championEval.candidateId) || candidates[0];
    const rawEval = result.evaluations.find(e => e.candidateId === championEval.candidateId);

    const promptWarsPayload: PromptWarsOutput = {
      currentReel: currentReelReference,
      interestDetected: latentInterest.inferredLatentInterest,
      why: latentInterest.reasoningChain,
      recommendedTechReel: championCand.title,
      category: rawEval?.assignedCategory || 'HLD',
      whyThisRecommendation: result.whyThisChampionRecommendation || rawEval?.proposedBridgeExplanation || `Bridges the student's observed curiosity into practical, industry-standard engineering principles.`,
      difficulty: rawEval?.difficulty || 'Intermediate',
      confidence: latentInterest.confidence,
      youtubeVideoId: championCand.id,
      youtubeVideoUrl: championCand.videoUrl,
      youtubeChannelTitle: championCand.channelTitle,
      youtubeThumbnailUrl: championCand.thumbnailUrl,
      youtubeViewCount: championCand.viewCount,
      isLiveYouTube: championCand.source === 'youtube_live'
    };

    const recommendationCandidates: RecommendationCandidate[] = result.evaluations.map(e => {
      const orig = candidates.find(c => c.id === e.candidateId) || candidates[0];
      return {
        candidateId: e.candidateId,
        title: orig.title,
        targetCategory: e.assignedCategory,
        conceptualDepth: e.difficulty,
        proposedBridgeExplanation: e.proposedBridgeExplanation,
        coreTechnicalFocus: orig.channelTitle,
        youtubeCandidate: orig
      };
    });

    return {
      evaluations: enrichedEvaluations,
      promptWarsPayload,
      championCandidate: championCand,
      recommendationCandidates
    };
  } catch (error) {
    console.warn('[CandidateEvaluatorAgent] Gemini call failed, using fallback:', error);
    return getFallbackYouTubeEvaluation(latentInterest, candidates, currentReelReference);
  }
}

export function getFallbackYouTubeEvaluation(
  latentInterest: LatentInterestOutput,
  candidates: YouTubeCandidate[],
  currentReelReference: string
): {
  evaluations: QualityEvaluationOutput[];
  promptWarsPayload: PromptWarsOutput;
  championCandidate: YouTubeCandidate;
  recommendationCandidates: RecommendationCandidate[];
} {
  const enrichedEvaluations: QualityEvaluationOutput[] = candidates.map(c => {
    const isHype = c.id.includes('hype') || c.title.toLowerCase().includes('replace all') || c.title.toLowerCase().includes('secret ai');

    if (isHype) {
      return {
        candidateId: c.id,
        title: c.title,
        isApproved: false,
        hypeScore: 0.94,
        technicalDepthScore: 0.12,
        educationalValueScore: 0.10,
        careerRelevanceScore: 0.15,
        finalScore: 0.05,
        rejectionReason: "Excessive clickbait and buzzwords. Lacks foundational technical depth.",
        youtubeCandidate: c,
        rubricBreakdown: {
          interestMatch: 0.20,
          educationalValue: 0.10,
          technicalDepth: 0.12,
          credibility: 0.15,
          careerUsefulness: 0.15,
          novelty: 0.05,
          antiHypeLevel: 0.06
        }
      };
    }

    const titleLower = c.title.toLowerCase();
    const isAI = titleLower.includes('transformer') || titleLower.includes('vector') || titleLower.includes('lora') || titleLower.includes('ai');
    const isSystemDesign = titleLower.includes('system design') || titleLower.includes('rate limiter') || titleLower.includes('sql') || titleLower.includes('nosql');
    const isSecurity = titleLower.includes('security') || titleLower.includes('buffer') || titleLower.includes('overflow');

    let assignedCat: 'DSA' | 'LLD' | 'HLD' | 'Cloud' | 'AI' | 'Cybersecurity' = 'HLD';
    if (isAI) assignedCat = 'AI';
    else if (isSecurity) assignedCat = 'Cybersecurity';
    else if (isSystemDesign) assignedCat = 'HLD';

    const interestLower = latentInterest.inferredLatentInterest.toLowerCase();
    const isAIInterest = interestLower.includes('ai') || interestLower.includes('transformer') || interestLower.includes('deep learning');
    const isSecurityInterest = interestLower.includes('security') || interestLower.includes('buffer');

    let score = 0.86;
    if (isAIInterest && isAI) score = 0.96;
    else if (isSecurityInterest && isSecurity) score = 0.96;
    else if (!isAIInterest && !isSecurityInterest && isSystemDesign) score = 0.96;

    return {
      candidateId: c.id,
      title: c.title,
      isApproved: true,
      hypeScore: 0.04,
      technicalDepthScore: isAI || isSystemDesign ? 0.94 : 0.88,
      educationalValueScore: 0.92,
      careerRelevanceScore: 0.96,
      finalScore: score,
      youtubeCandidate: c,
      rubricBreakdown: {
        interestMatch: score,
        educationalValue: 0.92,
        technicalDepth: isAI || isSystemDesign ? 0.94 : 0.88,
        credibility: 0.98,
        careerUsefulness: 0.96,
        novelty: 0.89,
        antiHypeLevel: 0.96
      }
    };
  });

  const defaultCand: YouTubeCandidate = {
    id: 'tIvCjH2ETzo',
    title: 'SQL vs NoSQL is the WRONG Question (System Design Tips)',
    channelTitle: 'Hello Interview',
    description: 'System design interview tips on database trade-offs.',
    durationSeconds: 58,
    viewCount: 150000,
    likeCount: 9500,
    publishedAt: '2024-01-15T00:00:00Z',
    thumbnailUrl: 'https://i.ytimg.com/vi/tIvCjH2ETzo/hqdefault.jpg',
    videoUrl: 'https://www.youtube.com/shorts/tIvCjH2ETzo',
    embedUrl: 'https://www.youtube.com/embed/tIvCjH2ETzo',
    source: 'youtube_live',
    searchQuery: 'system design fundamentals',
    isShortForm: true
  };

  const approved = enrichedEvaluations.filter(e => e.isApproved).sort((a, b) => (b.finalScore || 0) - (a.finalScore || 0));
  const championEval = approved[0] || enrichedEvaluations[0];
  const championCand = candidates.find(c => c.id === championEval?.candidateId) || candidates[0] || defaultCand;

  const interestLower = latentInterest.inferredLatentInterest.toLowerCase();
  let category: 'DSA' | 'LLD' | 'HLD' | 'Cloud' | 'AI' | 'Cybersecurity' = 'HLD';
  let bridgeExplanation = "Bridges the student's curiosity into essential industry skills with high architectural rigor.";

  if (interestLower.includes('ai') || interestLower.includes('transformer') || interestLower.includes('deep learning')) {
    category = 'AI';
    bridgeExplanation = "Directly bridges the student's interest in machine learning mechanisms into foundational attention models, vector representations, and parameter-efficient fine-tuning architectures.";
  } else if (interestLower.includes('security') || interestLower.includes('buffer')) {
    category = 'Cybersecurity';
    bridgeExplanation = "Connects low-level debugging curiosity to defensive security principles, memory safety, and exploit mitigation.";
  } else {
    category = 'HLD';
    bridgeExplanation = "Bridges developer culture and performance curiosity into high-scale distributed systems architecture, query access optimization, and reliability engineering.";
  }

  const promptWarsPayload: PromptWarsOutput = {
    currentReel: currentReelReference,
    interestDetected: latentInterest.inferredLatentInterest,
    why: latentInterest.reasoningChain,
    recommendedTechReel: championCand.title,
    category,
    whyThisRecommendation: bridgeExplanation,
    difficulty: 'Intermediate',
    confidence: latentInterest.confidence,
    youtubeVideoId: championCand.id,
    youtubeVideoUrl: championCand.videoUrl,
    youtubeChannelTitle: championCand.channelTitle,
    youtubeThumbnailUrl: championCand.thumbnailUrl,
    youtubeViewCount: championCand.viewCount,
    isLiveYouTube: championCand.source === 'youtube_live'
  };

  const recommendationCandidates: RecommendationCandidate[] = candidates.map(c => ({
    candidateId: c.id,
    title: c.title,
    targetCategory: category,
    conceptualDepth: 'Intermediate',
    proposedBridgeExplanation: `Connects ${latentInterest.inferredLatentInterest} to ${c.title}`,
    coreTechnicalFocus: c.channelTitle,
    youtubeCandidate: c
  }));

  return {
    evaluations: enrichedEvaluations,
    promptWarsPayload,
    championCandidate: championCand,
    recommendationCandidates
  };
}
