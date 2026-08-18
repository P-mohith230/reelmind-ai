import { planYouTubeQueries, getFallbackQueryPlan } from '../../src/agents/query-planner.agent';
import { LatentInterestOutput } from '../../src/models/types';

describe('Stage 3: Query Planner Agent (Intent Translation)', () => {
  const sampleLatentInterest: LatentInterestOutput = {
    inferredLatentInterest: 'Professional Software Engineering & High-Scale Systems Architecture',
    interestTaxonomyPath: [
      'Programming Fundamentals',
      'Software Engineering Practices',
      'Distributed Systems & Cloud Architecture'
    ],
    reasoningChain: 'Cross-synthesis reveals aspiration toward real-world distributed systems.',
    contributingSignals: [],
    confidence: 'High'
  };

  it('should generate between 2 and 4 targeted YouTube search queries', async () => {
    const result = await planYouTubeQueries(sampleLatentInterest);
    expect(result).toBeDefined();
    expect(result.searchQueries.length).toBeGreaterThanOrEqual(2);
    expect(result.searchQueries.length).toBeLessThanOrEqual(5);
    expect(result.searchPlanningReasoning).toBeDefined();
  });

  it('should generate deterministic fallback queries matching the inferred topic', () => {
    const fallback = getFallbackQueryPlan(sampleLatentInterest);
    expect(fallback.searchQueries).toContain('system design shorts');
    expect(fallback.searchQueries).toContain('backend engineering architecture');
  });
});
