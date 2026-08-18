import { defaultReelSource, MockReelSource } from '../../src/sources/mock-reel-source';
import { ReelDocument } from '../../src/models/types';

describe('Mock Reel Source (Feed Management & Category Filtering)', () => {
  it('should return all seed reels by default', async () => {
    const reels = await defaultReelSource.getFeedReels();
    expect(reels).toBeDefined();
    expect(reels.length).toBeGreaterThanOrEqual(14);
  });

  it('should support pagination with limit', async () => {
    const reels = await defaultReelSource.getFeedReels(5);
    expect(reels.length).toBe(5);
  });

  it('should filter reels by competition presets', async () => {
    const trapReels = await defaultReelSource.getFeedReels(10, 'trap_scenario');
    expect(trapReels.length).toBeGreaterThanOrEqual(4);
    expect(trapReels[0].id).toContain('reel_trap_');

    const aiReels = await defaultReelSource.getFeedReels(10, 'ai_explorer');
    expect(aiReels.length).toBeGreaterThanOrEqual(3);
    expect(aiReels[0].id).toContain('reel_ai_');
  });

  it('should filter reels accurately by technical categories', async () => {
    const vlogReels: ReelDocument[] = await defaultReelSource.getFeedReels(20, undefined, 'vlog');
    expect(vlogReels.length).toBeGreaterThanOrEqual(1);
    vlogReels.forEach(r => {
      expect(r.category.toLowerCase()).toBe('vlog');
    });

    const aiReels = await defaultReelSource.getFeedReels(20, undefined, 'ai');
    expect(aiReels.length).toBeGreaterThanOrEqual(1);

    const comedyReels = await defaultReelSource.getFeedReels(20, undefined, 'comedy');
    expect(comedyReels.length).toBeGreaterThanOrEqual(1);

    const hardwareReels = await defaultReelSource.getFeedReels(20, undefined, 'hardware');
    expect(hardwareReels.length).toBeGreaterThanOrEqual(1);

    const securityReels = await defaultReelSource.getFeedReels(20, undefined, 'security');
    expect(securityReels.length).toBeGreaterThanOrEqual(1);
  });

  it('should retrieve single reel document by id', async () => {
    const reel = await defaultReelSource.getReelById('reel_trap_01_java_gc');
    expect(reel).toBeDefined();
    expect(reel?.id).toBe('reel_trap_01_java_gc');
    expect(reel?.title).toContain('Java');
  });

  it('should return undefined for non-existent reel id', async () => {
    const nonExistent = await defaultReelSource.getReelById('reel_non_existent_999');
    expect(nonExistent).toBeUndefined();
  });
});
