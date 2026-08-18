import { evaluateYouTubeCandidates, getFallbackYouTubeEvaluation } from '../../src/agents/candidate-evaluator.agent';
import { YouTubeCandidate, LatentInterestOutput, QualityEvaluationOutput } from '../../src/models/types';

describe('Stage 4: Candidate Quality & Anti-Hype Judge Agent', () => {
  const sampleLatentInterest: LatentInterestOutput = {
    inferredLatentInterest: 'Professional Software Engineering & High-Scale Systems Architecture',
    interestTaxonomyPath: ['Programming', 'SWE', 'Distributed Systems'],
    reasoningChain: 'Aspiration toward backend architecture.',
    contributingSignals: [],
    confidence: 'High'
  };

  const sampleCandidates: YouTubeCandidate[] = [
    {
      id: 'K2Sd8JCT-kU',
      title: 'Rate Limiter System Design in Under 60 Seconds #techprep #programming #systemdesign',
      channelTitle: 'TechPrep',
      description: 'How token bucket algorithm implements distributed rate limiting in microservices.',
      durationSeconds: 45,
      viewCount: 500000,
      likeCount: 25000,
      publishedAt: '2026-01-01T00:00:00Z',
      thumbnailUrl: 'https://i.ytimg.com/vi/K2Sd8JCT-kU/hqdefault.jpg',
      videoUrl: 'https://www.youtube.com/shorts/K2Sd8JCT-kU',
      embedUrl: 'https://www.youtube.com/embed/K2Sd8JCT-kU',
      source: 'youtube_live',
      searchQuery: 'system design shorts',
      isShortForm: true
    },
    {
      id: 'hype_123',
      title: 'GET RICH IN 3 SECONDS WITH AI PROMPT HACKS $$$ 1000x SALARY NO CODING',
      channelTitle: 'GetRichQuick',
      description: 'Insane secrets to make millions without learning anything.',
      durationSeconds: 30,
      viewCount: 1000000,
      likeCount: 5000,
      publishedAt: '2026-01-01T00:00:00Z',
      thumbnailUrl: 'https://i.ytimg.com/vi/hype_123/hqdefault.jpg',
      videoUrl: 'https://www.youtube.com/shorts/hype_123',
      embedUrl: 'https://www.youtube.com/embed/hype_123',
      source: 'youtube_live',
      searchQuery: 'ai hacks',
      isShortForm: true
    }
  ];

  it('should evaluate candidates, penalize sensational hype, and select champion', async () => {
    const result = await evaluateYouTubeCandidates(sampleLatentInterest, sampleCandidates, 'trigger');
    expect(result).toBeDefined();
    expect(result.evaluations.length).toBe(2);
    expect(result.championCandidate).toBeDefined();
    expect(result.promptWarsPayload).toBeDefined();

    // High quality video must have low hype and high depth
    const rateLimiterEval = result.evaluations.find((e: QualityEvaluationOutput) => e.candidateId === 'K2Sd8JCT-kU');
    expect(rateLimiterEval).toBeDefined();
    expect(rateLimiterEval!.hypeScore).toBeLessThan(0.3);
    expect(rateLimiterEval!.technicalDepthScore).toBeGreaterThan(0.6);

    // Champion must be the technical Rate Limiter video
    expect(result.championCandidate.id).toBe('K2Sd8JCT-kU');
    expect(result.promptWarsPayload.category).toBeDefined();
    expect(result.promptWarsPayload.difficulty).toBeDefined();
  });

  it('should produce deterministic fallback evaluations when Gemini is unavailable', () => {
    const fallback = getFallbackYouTubeEvaluation(sampleLatentInterest, sampleCandidates, 'test_trigger');
    expect(fallback).toBeDefined();
    expect(fallback.evaluations.length).toBe(2);
    expect(fallback.championCandidate).toBeDefined();
    expect(fallback.promptWarsPayload.recommendedTechReel).toBeDefined();
    expect(fallback.promptWarsPayload.whyThisRecommendation).toContain('distributed systems architecture');
  });

  it('should handle empty candidates array gracefully with fallback champion', () => {
    const fallback = getFallbackYouTubeEvaluation(sampleLatentInterest, [], 'empty');
    expect(fallback).toBeDefined();
    expect(fallback.championCandidate).toBeDefined();
    expect(fallback.evaluations.length).toBe(0);
  });
});
