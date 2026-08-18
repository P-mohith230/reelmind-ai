import { TestBed } from '@angular/core/testing';
import { SessionService } from './session.service';
import { ApiService } from './api.service';
import { of } from 'rxjs';
import { ReelDocument } from '../models/reel.model';

describe('SessionService (Client Reactive State & Telemetry)', () => {
  let service: SessionService;
  let mockApiService: jasmine.SpyObj<ApiService>;

  const mockReels: ReelDocument[] = [
    {
      id: 'reel_trap_01_java_gc',
      title: 'Java GC Joke',
      creator: '@dev',
      durationSeconds: 30,
      transcript: 'JVM heap leak',
      surfaceTopic: 'Java GC',
      category: 'Comedy',
      tags: ['#java'],
      thumbnailGradient: ['#F44336', '#E91E63'],
      hypeBaselineScore: 0.1,
      technicalDepthBaseline: 0.5,
      createdAt: '2026-08-18T00:00:00Z'
    },
    {
      id: 'reel_trap_02_swe_vlog',
      title: 'SWE Day in Life',
      creator: '@swe',
      durationSeconds: 45,
      transcript: 'Google SWE vlog',
      surfaceTopic: 'SWE Vlog',
      category: 'Vlog',
      tags: ['#vlog'],
      thumbnailGradient: ['#2196F3', '#00BCD4'],
      hypeBaselineScore: 0.1,
      technicalDepthBaseline: 0.4,
      createdAt: '2026-08-18T00:00:00Z'
    }
  ];

  beforeEach(() => {
    mockApiService = jasmine.createSpyObj('ApiService', ['getFeedReels', 'recordInteraction', 'runPipeline']);
    mockApiService.getFeedReels.and.returnValue(of({ reels: mockReels, total: 2, preset: 'trap_scenario' }));
    mockApiService.recordInteraction.and.returnValue(of({ success: true, interactionId: 'int_1', totalSessionInteractions: 1 }));

    TestBed.configureTestingModule({
      providers: [
        SessionService,
        { provide: ApiService, useValue: mockApiService }
      ]
    });

    localStorage.clear();
    service = TestBed.inject(SessionService);
  });

  it('should initialize with default trap_scenario preset and loaded feed reels', () => {
    expect(service.activePreset()).toBe('trap_scenario');
    expect(service.feedReels().length).toBe(2);
    expect(service.activeReelIndex()).toBe(0);
    expect(service.activeReel()).toBe(mockReels[0]);
  });

  it('should toggle Like action on and off reactively', () => {
    // Action 1: Like
    service.recordAction('reel_trap_01_java_gc', 'LIKE');
    const interaction1 = service.getInteraction('reel_trap_01_java_gc');
    expect(interaction1?.didLike).toBe(false); // was initially true from auto-seed, so toggles to false

    // Action 2: Like again
    service.recordAction('reel_trap_01_java_gc', 'LIKE');
    const interaction2 = service.getInteraction('reel_trap_01_java_gc');
    expect(interaction2?.didLike).toBe(true); // toggles back to true
  });

  it('should navigate through reels with nextReel and prevReel', () => {
    expect(service.activeReelIndex()).toBe(0);
    service.nextReel();
    expect(service.activeReelIndex()).toBe(1);
    service.prevReel();
    expect(service.activeReelIndex()).toBe(0);
  });
});
