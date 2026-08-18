import { runRecommendationPipeline } from '../../src/pipeline/recommendation.pipeline';
import { SEED_REELS } from '../../src/data/seed-reels';
import { ReelInteraction } from '../../src/models/types';

describe('Recommendation Pipeline Orchestrator (End-to-End 4-Stage Execution)', () => {
  jest.setTimeout(45000);
  const watchedReels = SEED_REELS.slice(0, 4);
  const sampleInteractions: ReelInteraction[] = watchedReels.map((r, idx) => ({
    interactionId: `test_int_${idx}`,
    sessionId: 'test_pipeline_session',
    reelId: r.id,
    action: 'LIKE',
    watchTimeSeconds: r.durationSeconds,
    totalDurationSeconds: r.durationSeconds,
    completionRate: 1.0,
    didLike: true,
    didSave: idx === 1 || idx === 3,
    didRewatch: idx === 0,
    timestamp: new Date().toISOString()
  }));

  it('should execute all 4 stages and produce a standardized Prompt Wars output', async () => {
    const result = await runRecommendationPipeline(
      'test_pipeline_session',
      watchedReels,
      sampleInteractions
    );

    expect(result).toBeDefined();
    expect(result.sessionId).toBe('test_pipeline_session');
    expect(result.stage1_understanding.length).toBeGreaterThanOrEqual(1);
    expect(result.stage2_latentInterest).toBeDefined();
    expect(result.stage3_candidates.length).toBeGreaterThanOrEqual(1);
    expect(result.stage4_evaluations.length).toBeGreaterThanOrEqual(1);

    // Standardized Output Checks
    expect(result.promptWarsPayload).toBeDefined();
    expect(result.promptWarsPayload.interestDetected).toBeDefined();
    expect(result.promptWarsPayload.recommendedTechReel).toBeDefined();
    expect(result.promptWarsPayload.youtubeVideoUrl).toContain('youtube.com');
    expect(result.promptWarsPayload.category).toBeDefined();
    expect(result.promptWarsPayload.difficulty).toBeDefined();
    expect(result.promptWarsPayload.confidence).toBeDefined();

    // Topology Graph Checks
    expect(result.graph).toBeDefined();
    expect(result.graph.nodes.length).toBeGreaterThanOrEqual(10);
    expect(result.graph.edges.length).toBeGreaterThanOrEqual(8);
  }, 60000);
});
