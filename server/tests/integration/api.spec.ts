import request from 'supertest';
import { app } from '../../src/server';

describe('Google ReelMind REST API Integration Tests', () => {
  const testSessionId = `test_sess_${Date.now()}`;

  it('GET /api/health - should return healthy status and security headers', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('healthy');
    expect(res.body.service).toBe('Google ReelMind API');
    // Verify Helmet security headers
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });

  it('GET /api/reels/feed - should return paginated seed reels', async () => {
    const res = await request(app).get('/api/reels/feed?limit=10&preset=trap_scenario');
    expect(res.status).toBe(200);
    expect(res.body.reels).toBeDefined();
    expect(Array.isArray(res.body.reels)).toBe(true);
    expect(res.body.reels.length).toBeGreaterThanOrEqual(4);
    expect(res.body.reels[0].id).toContain('reel_trap_');
  });

  it('GET /api/reels/feed?category=vlog - should filter reels by category', async () => {
    const res = await request(app).get('/api/reels/feed?category=vlog');
    expect(res.status).toBe(200);
    expect(res.body.reels.length).toBeGreaterThan(0);
    expect(res.body.reels.every((r: any) => r.category.toLowerCase() === 'vlog')).toBe(true);
  });

  it('GET /api/reels/:id - should return single reel document or 404', async () => {
    const validRes = await request(app).get('/api/reels/reel_trap_01_java_gc');
    expect(validRes.status).toBe(200);
    expect(validRes.body.title).toContain('Java');

    const invalidRes = await request(app).get('/api/reels/non_existent_id');
    expect(invalidRes.status).toBe(404);
  });

  it('POST /api/interactions/record - should validate and record telemetry signal', async () => {
    const payload = {
      sessionId: testSessionId,
      reelId: 'reel_trap_01_java_gc',
      action: 'LIKE',
      watchTimeSeconds: 28,
      totalDurationSeconds: 28,
      didLike: true,
      didSave: false,
      didRewatch: true
    };

    const res = await request(app)
      .post('/api/interactions/record')
      .send(payload);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.interactionId).toBeDefined();
    expect(res.body.totalSessionInteractions).toBeGreaterThanOrEqual(1);
  });

  it('POST /api/interactions/record - should reject invalid payloads with 400', async () => {
    const invalidPayload = {
      sessionId: '', // empty session id fails schema validation
      action: 'LIKE'
    };

    const res = await request(app)
      .post('/api/interactions/record')
      .send(invalidPayload);

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Invalid interaction payload');
  });

  it('POST /api/pipeline/analyze - should execute 4-stage pipeline and return graph', async () => {
    const res = await request(app)
      .post('/api/pipeline/analyze')
      .send({
        sessionId: testSessionId,
        preset: 'trap_scenario'
      });

    expect(res.status).toBe(200);
    expect(res.body.stage1_understanding).toBeDefined();
    expect(res.body.stage2_latentInterest).toBeDefined();
    expect(res.body.stage3_candidates).toBeDefined();
    expect(res.body.stage4_evaluations).toBeDefined();
    expect(res.body.promptWarsPayload).toBeDefined();
    expect(res.body.promptWarsPayload.interestDetected).toBeDefined();
    expect(res.body.graph).toBeDefined();
  }, 25000);

  it('GET /api/sessions/:sessionId/graph - should return generated topology graph', async () => {
    const res = await request(app).get(`/api/sessions/${testSessionId}/graph`);
    expect(res.status).toBe(200);
    expect(res.body.nodes).toBeDefined();
    expect(res.body.edges).toBeDefined();
  });
});
