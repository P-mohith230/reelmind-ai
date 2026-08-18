import { Injectable, inject, signal, computed } from '@angular/core';
import { ApiService } from './api.service';
import { ReelDocument, ReelInteraction, PipelineExecutionResult } from '../models/reel.model';

@Injectable({
  providedIn: 'root'
})
export class SessionService {
  private api = inject(ApiService);

  // Reactive State Signals
  readonly sessionId = signal<string>(`sess_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`);
  readonly activePreset = signal<'trap_scenario' | 'ai_explorer' | 'sandbox'>('trap_scenario');
  readonly activeCategory = signal<string>('all');
  readonly feedReels = signal<ReelDocument[]>([]);
  readonly activeReelIndex = signal<number>(0);
  readonly interactions = signal<ReelInteraction[]>([]);
  readonly isAnalyzing = signal<boolean>(false);
  readonly currentStageIndex = signal<number>(0); // 0: Idle, 1: Understanding, 2: Inference, 3: Candidates, 4: Quality Judge, 5: Complete
  readonly pipelineResult = signal<PipelineExecutionResult | null>(null);
  readonly error = signal<string | null>(null);
  readonly activeView = signal<'feed' | 'analyze' | 'graph' | 'recommendation' | 'inspector'>('feed');

  // Computed Properties
  readonly activeReel = computed(() => {
    const reels = this.feedReels();
    const index = this.activeReelIndex();
    return reels[index] || null;
  });

  readonly totalInteractionsCount = computed(() => this.interactions().length);

  readonly canAnalyze = computed(() => this.interactions().length >= 1 || this.feedReels().length > 0);

  constructor() {
    // Restore preset from localStorage if available
    const savedPreset = (localStorage.getItem('reelmind_active_preset') || 'trap_scenario') as 'trap_scenario' | 'ai_explorer' | 'sandbox';
    this.initSession(savedPreset, false);
  }

  private getStorageKey(preset: string): string {
    return `reelmind_interactions_${preset}`;
  }

  getInteraction(reelId: string): ReelInteraction | undefined {
    return this.interactions().find(i => i.reelId === reelId);
  }

  setCategory(category: string) {
    this.activeCategory.set(category);
    this.activeReelIndex.set(0);
    this.loadFeed();
  }

  selectPreset(preset: 'trap_scenario' | 'ai_explorer' | 'sandbox') {
    if (this.activePreset() === preset && this.feedReels().length > 0) {
      return; // Do nothing if already on this preset
    }
    this.initSession(preset, false);
  }

  initSession(preset: 'trap_scenario' | 'ai_explorer' | 'sandbox' = 'trap_scenario', forceReset: boolean = false) {
    const newSessionId = `sess_${preset}_${Date.now().toString(36)}`;
    this.sessionId.set(newSessionId);
    this.activePreset.set(preset);
    localStorage.setItem('reelmind_active_preset', preset);
    this.error.set(null);
    this.activeReelIndex.set(0);
    this.currentStageIndex.set(0);

    // Immediately load saved interactions from localStorage if available
    const storageKey = this.getStorageKey(preset);
    const savedJson = !forceReset ? localStorage.getItem(storageKey) : null;
    if (savedJson !== null) {
      try {
        const saved = JSON.parse(savedJson);
        if (Array.isArray(saved)) {
          this.interactions.set(saved);
        }
      } catch (e) {
        console.warn('Failed to parse saved interactions:', e);
      }
    }

    this.loadFeed(forceReset);
  }

  private loadFeed(forceReset: boolean = false) {
    const preset = this.activePreset();
    const category = this.activeCategory();
    const storageKey = this.getStorageKey(preset);

    this.api.getFeedReels(20, preset, category).subscribe({
      next: (res) => {
        this.feedReels.set(res.reels);

        // If interactions are already loaded from localStorage and not a forceReset, keep them!
        const existing = this.interactions();
        if (existing.length > 0 && !forceReset) {
          return;
        }

        // Initialize seed interactions for first-time visits
        let initial: ReelInteraction[] = [];

        if (preset === 'trap_scenario') {
          initial = res.reels.slice(0, 4).map((r, idx) => ({
            interactionId: `auto_trap_${idx}`,
            sessionId: this.sessionId(),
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
        } else if (preset === 'ai_explorer') {
          initial = res.reels.slice(0, 4).map((r, idx) => ({
            interactionId: `auto_ai_${idx}`,
            sessionId: this.sessionId(),
            reelId: r.id,
            action: 'LIKE',
            watchTimeSeconds: r.durationSeconds,
            totalDurationSeconds: r.durationSeconds,
            completionRate: 1.0,
            didLike: true,
            didSave: idx === 0 || idx === 2,
            didRewatch: idx === 1,
            timestamp: new Date().toISOString()
          }));
        } else {
          // Sandbox starts empty
          initial = [];
        }

        this.interactions.set(initial);
        localStorage.setItem(storageKey, JSON.stringify(initial));
      },
      error: (err) => {
        console.error('Failed to load feed reels:', err);
        this.error.set('Could not connect to ReelMind backend.');
      }
    });
  }

  recordAction(reelId: string, action: 'LIKE' | 'REWATCH' | 'SAVE' | 'SKIP') {
    const reel = this.feedReels().find(r => r.id === reelId);
    if (!reel) return;

    const currentList = [...this.interactions()];
    const existingIndex = currentList.findIndex(i => i.reelId === reelId);

    let updatedInteraction: ReelInteraction;

    if (existingIndex >= 0) {
      const current = currentList[existingIndex];
      // Clean toggle: if already active, toggle OFF; otherwise turn ON
      const newLike = action === 'LIKE' ? !current.didLike : current.didLike;
      const newSave = action === 'SAVE' ? !current.didSave : current.didSave;
      const newRewatch = action === 'REWATCH' ? !current.didRewatch : current.didRewatch;

      updatedInteraction = {
        ...current,
        didLike: newLike,
        didSave: newSave,
        didRewatch: newRewatch,
        action,
        timestamp: new Date().toISOString()
      };
      currentList[existingIndex] = updatedInteraction;
    } else {
      updatedInteraction = {
        interactionId: `int_${Date.now()}`,
        sessionId: this.sessionId(),
        reelId,
        action,
        watchTimeSeconds: reel.durationSeconds,
        totalDurationSeconds: reel.durationSeconds,
        completionRate: 1.0,
        didLike: action === 'LIKE',
        didSave: action === 'SAVE',
        didRewatch: action === 'REWATCH',
        timestamp: new Date().toISOString()
      };
      currentList.push(updatedInteraction);
    }

    // Set new array reference in signal
    this.interactions.set(currentList);

    // Save persistently to localStorage for this preset
    const storageKey = this.getStorageKey(this.activePreset());
    localStorage.setItem(storageKey, JSON.stringify(currentList));

    // Sync with backend asynchronously
    this.api.recordInteraction(updatedInteraction).subscribe({
      error: (e) => console.warn('Could not sync interaction to backend:', e)
    });
  }

  nextReel() {
    const current = this.activeReelIndex();
    if (current < this.feedReels().length - 1) {
      this.activeReelIndex.set(current + 1);
    } else {
      this.activeReelIndex.set(0);
    }
  }

  prevReel() {
    const current = this.activeReelIndex();
    if (current > 0) {
      this.activeReelIndex.set(current - 1);
    }
  }

  triggerAnalysis() {
    this.isAnalyzing.set(true);
    this.activeView.set('analyze');
    this.currentStageIndex.set(1);

    const triggerReel = this.activeReel();
    const triggerId = triggerReel ? triggerReel.id : undefined;

    // Simulate real-time reasoning stages
    setTimeout(() => this.currentStageIndex.set(2), 600);
    setTimeout(() => this.currentStageIndex.set(3), 1200);
    setTimeout(() => this.currentStageIndex.set(4), 1800);

    this.api.runPipeline(this.sessionId(), triggerId, this.activePreset(), this.interactions()).subscribe({
      next: (res) => {
        setTimeout(() => {
          this.currentStageIndex.set(5);
          this.pipelineResult.set(res);
          this.isAnalyzing.set(false);
          this.activeView.set('recommendation');
        }, 2200);
      },
      error: (err) => {
        console.error('Pipeline error:', err);
        this.error.set('Pipeline analysis encountered an issue.');
        this.isAnalyzing.set(false);
      }
    });
  }

  setView(view: 'feed' | 'analyze' | 'graph' | 'recommendation' | 'inspector') {
    this.activeView.set(view);
  }

  resetSession() {
    // Force reset: clear localStorage for this preset and reseed default scenario
    const storageKey = this.getStorageKey(this.activePreset());
    localStorage.removeItem(storageKey);
    this.pipelineResult.set(null);
    this.initSession(this.activePreset(), true);
    this.activeView.set('feed');
  }
}
