import { analyzeReel, getFallbackReelUnderstanding } from '../../src/agents/reel-understanding.agent';
import { ReelDocument } from '../../src/models/types';

describe('Stage 1: Reel Understanding Agent (Perception)', () => {
  const sampleReel: ReelDocument = {
    id: 'reel_trap_01_java_gc',
    title: 'When Java Garbage Collector Pauses in Production',
    creator: '@dev_humor',
    durationSeconds: 28,
    transcript: 'POV: You forgot to tune your JVM heap allocation and a Stop-The-World GC pause hits right when your boss walks over.',
    surfaceTopic: 'Java Garbage Collection',
    category: 'Comedy',
    tags: ['#java', '#jvm', '#memoryleak'],
    thumbnailGradient: ['#F44336', '#E91E63'],
    hypeBaselineScore: 0.05,
    technicalDepthBaseline: 0.45,
    createdAt: '2026-08-18T09:00:00Z'
  };

  it('should parse reel metadata and output structured understanding', async () => {
    const result = await analyzeReel(sampleReel);
    expect(result).toBeDefined();
    expect(result.reelId).toBe(sampleReel.id);
    expect(result.surfaceTopic).toBeDefined();
    expect(result.primaryDomain).toBeDefined();
    expect(result.apparentInterestSignal).toBeDefined();
    expect(typeof result.technicalDepthScore).toBe('number');
    expect(result.technicalDepthScore).toBeGreaterThanOrEqual(0);
    expect(result.technicalDepthScore).toBeLessThanOrEqual(1);
    expect(['humor', 'educational', 'inspirational', 'promotional', 'critical', 'informational']).toContain(result.tone);
  });

  it('should produce deterministic fallback output if Gemini API is unreachable', () => {
    const fallback = getFallbackReelUnderstanding(sampleReel);
    expect(fallback.reelId).toBe('reel_trap_01_java_gc');
    expect(fallback.primaryDomain).toBe('Programming Languages & Runtimes');
    expect(fallback.surfaceTopic).toContain('Java Garbage Collection');
    expect(fallback.technicalDepthScore).toBe(0.45);
    expect(fallback.tone).toBe('humor');
    expect(fallback.apparentInterestSignal).toContain('memory');
  });
});
