import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ApiService } from './api.service';
import { ReelDocument } from '../models/reel.model';

describe('ApiService (HTTP Client & API Communication)', () => {
  let service: ApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ApiService]
    });
    service = TestBed.inject(ApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch feed reels with category and preset query parameters', () => {
    const mockResponse = {
      reels: [
        {
          id: 'reel_01',
          title: 'Test Reel',
          creator: '@test',
          durationSeconds: 30,
          surfaceTopic: 'Testing',
          category: 'Software Engineering',
          tags: ['#test'],
          thumbnailGradient: ['#1D4ED8', '#0284C7'],
          hypeBaselineScore: 0.1,
          technicalDepthBaseline: 0.8,
          createdAt: '2026-01-01'
        }
      ],
      total: 1,
      preset: 'trap_scenario',
      category: 'vlog'
    };

    service.getFeedReels(10, 'trap_scenario', 'vlog').subscribe(res => {
      expect(res.reels.length).toBe(1);
      expect(res.preset).toBe('trap_scenario');
      expect(res.category).toBe('vlog');
    });

    const req = httpMock.expectOne(req => req.url.includes('/api/reels/feed'));
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('preset') || req.request.url).toContain('preset=trap_scenario');
    expect(req.request.params.get('category') || req.request.url).toContain('category=vlog');
    req.flush(mockResponse);
  });

  it('should record user interaction via POST /api/interactions/record', () => {
    const payload = {
      sessionId: 'sess_123',
      reelId: 'reel_01',
      action: 'LIKE',
      watchTimeSeconds: 25,
      totalDurationSeconds: 30,
      didLike: true
    };

    service.recordInteraction(payload).subscribe(res => {
      expect(res.success).toBe(true);
      expect(res.interactionId).toBe('int_123');
    });

    const req = httpMock.expectOne(req => req.url.includes('/api/interactions/record'));
    expect(req.request.method).toBe('POST');
    req.flush({ success: true, interactionId: 'int_123', totalSessionInteractions: 1 });
  });

  it('should trigger pipeline execution via POST /api/pipeline/analyze', () => {
    service.runPipeline('sess_123', 'reel_01', 'trap_scenario').subscribe(res => {
      expect(res).toBeDefined();
    });

    const req = httpMock.expectOne(req => req.url.includes('/api/pipeline/analyze'));
    expect(req.request.method).toBe('POST');
    req.flush({ sessionId: 'sess_123' });
  });

  it('should check health status via GET /api/health', () => {
    service.checkHealth().subscribe(res => {
      expect(res.status).toBe('ok');
      expect(res.geminiConfigured).toBe(true);
    });

    const req = httpMock.expectOne(req => req.url.includes('/api/health'));
    expect(req.request.method).toBe('GET');
    req.flush({ status: 'ok', geminiConfigured: true });
  });
});
