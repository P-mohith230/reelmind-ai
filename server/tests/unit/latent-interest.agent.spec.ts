import { inferLatentInterest, getFallbackLatentInterest } from '../../src/agents/latent-interest.agent';
import { ReelUnderstandingOutput, ReelInteraction } from '../../src/models/types';

describe('Stage 2: Latent Interest Inference Agent (Core Cognitive Synthesis)', () => {
  const sampleUnderstandings: ReelUnderstandingOutput[] = [
    {
      reelId: 'reel_trap_01_java_gc',
      surfaceTopic: 'Java Garbage Collection',
      primaryDomain: 'Programming Languages & Runtimes',
      subTopics: ['JVM', 'GC'],
      apparentInterestSignal: 'Curiosity about JVM runtime internals and memory optimization',
      technicalDepthScore: 0.45,
      hypeLevelScore: 0.05,
      tone: 'humor'
    },
    {
      reelId: 'reel_trap_02_swe_vlog',
      surfaceTopic: 'Software Engineer Lifestyle',
      primaryDomain: 'Software Engineering Career',
      subTopics: ['Day in Life', 'Google SWE'],
      apparentInterestSignal: 'Aspiration toward professional Google software engineering culture',
      technicalDepthScore: 0.40,
      hypeLevelScore: 0.15,
      tone: 'educational'
    },
    {
      reelId: 'reel_ai_01_transformer',
      surfaceTopic: 'Transformer Self-Attention',
      primaryDomain: 'Artificial Intelligence & Deep Learning',
      subTopics: ['Attention Mechanism', 'QKV', 'LLMs'],
      apparentInterestSignal: 'Desire to understand internal attention weight mechanics in modern neural models',
      technicalDepthScore: 0.85,
      hypeLevelScore: 0.05,
      tone: 'educational'
    },
    {
      reelId: 'reel_sec_01_buffer_overflow',
      surfaceTopic: 'Stack Buffer Overflow',
      primaryDomain: 'Cybersecurity & Systems Programming',
      subTopics: ['Memory Safety', 'C/C++', 'GDB'],
      apparentInterestSignal: 'Interest in low-level memory layout and binary exploitation analysis',
      technicalDepthScore: 0.85,
      hypeLevelScore: 0.05,
      tone: 'educational'
    },
    {
      reelId: 'reel_hw_01_pcie5',
      surfaceTopic: 'PCIe Gen 5 NVMe SSD Benchmark',
      primaryDomain: 'Computer Hardware & Architecture',
      subTopics: ['NVMe', 'PCIe 5.0', 'DirectStorage'],
      apparentInterestSignal: 'Curiosity about hardware throughput and memory storage interface benchmarks',
      technicalDepthScore: 0.70,
      hypeLevelScore: 0.10,
      tone: 'informational'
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
    const result = await inferLatentInterest(sampleUnderstandings.slice(0, 2), sampleInteractions);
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
      [sampleUnderstandings[1]],
      singleVlogInteraction
    );

    expect(fallback.inferredLatentInterest).toContain('Software Engineering');
    expect(fallback.interestTaxonomyPath).toContain('Software Engineering Culture');
    expect(fallback.reasoningChain).toContain('engineering team workflows');
  });

  it('should infer deep learning interest when user interacts with AI/ML reels', () => {
    const aiInteraction: ReelInteraction[] = [
      {
        interactionId: 'int_ai',
        sessionId: 'test_sess',
        reelId: 'reel_ai_01_transformer',
        action: 'LIKE',
        watchTimeSeconds: 58,
        totalDurationSeconds: 58,
        completionRate: 1.0,
        didLike: true,
        didSave: true,
        didRewatch: true,
        timestamp: new Date().toISOString()
      }
    ];

    const fallback = getFallbackLatentInterest(
      [sampleUnderstandings[2]],
      aiInteraction
    );

    expect(fallback.inferredLatentInterest).toContain('Deep Learning');
    expect(fallback.interestTaxonomyPath.join(' ')).toContain('Transformer Architectures');
  });

  it('should infer cybersecurity interest when user interacts with Security reels', () => {
    const secInteraction: ReelInteraction[] = [
      {
        interactionId: 'int_sec',
        sessionId: 'test_sess',
        reelId: 'reel_sec_01_buffer_overflow',
        action: 'LIKE',
        watchTimeSeconds: 52,
        totalDurationSeconds: 52,
        completionRate: 1.0,
        didLike: true,
        didSave: true,
        didRewatch: false,
        timestamp: new Date().toISOString()
      }
    ];

    const fallback = getFallbackLatentInterest(
      [sampleUnderstandings[3]],
      secInteraction
    );

    expect(fallback.inferredLatentInterest).toContain('Security');
    expect(fallback.interestTaxonomyPath.join(' ')).toContain('Memory Safety');
  });

  it('should infer hardware architecture interest when user interacts with Hardware reels', () => {
    const hwInteraction: ReelInteraction[] = [
      {
        interactionId: 'int_hw',
        sessionId: 'test_sess',
        reelId: 'reel_hw_01_pcie5',
        action: 'LIKE',
        watchTimeSeconds: 40,
        totalDurationSeconds: 40,
        completionRate: 1.0,
        didLike: true,
        didSave: false,
        didRewatch: true,
        timestamp: new Date().toISOString()
      }
    ];

    const fallback = getFallbackLatentInterest(
      [sampleUnderstandings[4]],
      hwInteraction
    );

    expect(fallback.inferredLatentInterest).toContain('Hardware');
    expect(fallback.interestTaxonomyPath.join(' ')).toContain('Hardware');
  });
});
