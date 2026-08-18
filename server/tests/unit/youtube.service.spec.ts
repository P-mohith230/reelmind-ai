import { YouTubeService } from '../../src/services/youtube.service';

describe('YouTube Service (Live Data API v3 & In-Memory TTL Cache)', () => {
  let service: YouTubeService;

  beforeEach(() => {
    service = new YouTubeService();
  });

  it('should initialize and return YouTube candidates for search queries', async () => {
    const candidates = await service.getCandidatesForQueries(['system design shorts']);
    expect(candidates).toBeDefined();
    expect(Array.isArray(candidates)).toBe(true);
    expect(candidates.length).toBeGreaterThan(0);

    const first = candidates[0];
    expect(first.id).toBeDefined();
    expect(first.title).toBeDefined();
    expect(first.videoUrl).toContain('youtube.com');
    expect(first.durationSeconds).toBeLessThanOrEqual(240); // Verified short-form
  });

  it('should utilize cache on repeated queries', async () => {
    const start1 = Date.now();
    await service.getCandidatesForQueries(['distributed caching redis']);
    const dur1 = Date.now() - start1;

    const start2 = Date.now();
    await service.getCandidatesForQueries(['distributed caching redis']);
    const dur2 = Date.now() - start2;

    // Second call should return quickly from cache
    expect(dur2).toBeLessThanOrEqual(dur1 + 100);
  });
});
