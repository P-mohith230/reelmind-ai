import { inferLatentInterest, getFallbackLatentInterest } from '../../src/agents/latent-interest.agent';
import { ReelUnderstandingOutput, ReelInteraction } from '../../src/models/types';

describe('Stage 2: Latent Interest Inference Agent (Core Cognitive Synthesis)', () => {
  const sampleUnderstandings: ReelUnderstandingOutput[] = [
    {
      reelId: 'reel_trap_01_java_gc',
      surfaceTopic: 'Java Garbage Collection',
      primaryDomain: 'Computer Science',
      subTopics: ['JVM', 'GC'],
      apparentInterestSignal: 'Curiosity about JVM runtime internals and memory optimization',
      technicalDepthScore: 0.45,
      hypeLevelScore: 0.05,
      tone: 'humor'
    },
    {
      reelId: 'reel_trap_02_swe_vlog',
      surfaceTopic: 'Software Engineer Lifestyle',
      primaryDomain: 'Software Engineering',
      subTopics: ['Day in Life', 'Google SWE'],
      apparentInterestSignal: 'Aspiration toward professional Google software engineering culture',
      technicalDepthScore: 0.40,
      hypeLevelScore: 0.15,
      tone: 'educational'
    },
    {
      reelId: 'reel_trap_03_leetcode_joke',
      surfaceTopic: 'Coding Interview Satire',
      primaryDomain: 'Data Structures & Algorithms',
      subTopics: ['DSA', 'LeetCode'],
      apparentInterestSignal: 'Preparation for competitive technical coding interviews',
      technicalDepthScore: 0.50,
      hypeLevelScore: 0.10,
      tone: 'humor'
    },
    {
      reelId: 'reel_trap_04_laptop_comp',
      surfaceTopic: 'Developer Workstation Benchmark',
      primaryDomain: 'Computer Hardware',
      subTopics: ['M3 Max', 'ThinkPad'],
      apparentInterestSignal: 'Optimization of developer tooling and compile performance',
      technicalDepthScore: 0.70,
      hypeLevelScore: 0.08,
      tone: 'critical'
    }
  ];

  const sampleInteractions: ReelInteraction[] = [
    {
      interactionId: 'int_1',
      sessionId: 'test_sess',
      reelId: 'reel_trap_01_java_gc',
      action: 'LIKE',
      watchTimeSeconds: 28,
      totalDurationSeconds: 28,
      completionRate: 1.0,
      didLike: true,
      didSave: false,
      didRewatch: true,
      timestamp: new Date().toISOString()
    },
    {
      interactionId: 'int_2',
      sessionId: 'test_sess',
      reelId: 'reel_trap_02_swe_vlog',
      action: 'LIKE',
      watchTimeSeconds: 45,
      totalDurationSeconds: 45,
      completionRate: 1.0,
      didLike: true,
      didSave: true,
      didRewatch: false,
      timestamp: new Date().toISOString()
    }
  ];

  it('should successfully bypass the shallow keyword trap and infer broad systems engineering', async () => {
    const result = await inferLatentInterest(sampleUnderstandings, sampleInteractions);
    expect(result).toBeDefined();
    expect(result.inferredLatentInterest).toBeDefined();
    expect(result.inferredLatentInterest.toLowerCase()).not.toBe('java');
    expect(result.inferredLatentInterest.toLowerCase()).not.toBe('humor');
    expect(result.interestTaxonomyPath.length).toBeGreaterThanOrEqual(2);
    expect(result.reasoningChain).toBeDefined();
    expect(result.contributingSignals.length).toBeGreaterThanOrEqual(1);
    expect(['High', 'Medium', 'Low']).toContain(result.confidence);
  });

  it('should dynamically infer single-category interest when user only interacts with SWE vlogs', () => {
    const singleVlogInteraction: ReelInteraction[] = [
      {
        interactionId: 'int_vlog',
        sessionId: 'test_sess',
        reelId: 'reel_trap_02_swe_vlog',
        action: 'LIKE',
        watchTimeSeconds: 45,
        totalDurationSeconds: 45,
        completionRate: 1.0,
        didLike: true,
        didSave: true,
        didRewatch: false,
        timestamp: new Date().toISOString()
      }
    ];

    const fallback = getFallbackLatentInterest(
      [sampleUnderstandings[1]], // only vlog understanding
      singleVlogInteraction
    );

    expect(fallback.inferredLatentInterest).toContain('Software Engineering');
    expect(fallback.interestTaxonomyPath).toContain('Software Engineering Culture');
    expect(fallback.reasoningChain).toContain('engineering team workflows');
  });
});
