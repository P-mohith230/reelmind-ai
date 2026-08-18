import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ReelDocument, PipelineExecutionResult, InterestGraph, ReelInteraction } from '../models/reel.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);
  
  private get baseUrl(): string {
    if (typeof window !== 'undefined') {
      // If running on Angular dev server (port 4200), point to local Express backend (port 3000)
      if (window.location.port === '4200') {
        return 'http://localhost:3000/api';
      }
      // In production / Cloud Run / custom domain, use relative origin
      return `${window.location.origin}/api`;
    }
    return 'http://localhost:3000/api';
  }

  getFeedReels(limit: number = 20, preset?: string, category?: string): Observable<{ reels: ReelDocument[]; total: number; preset: string; category?: string }> {
    let url = `${this.baseUrl}/reels/feed?limit=${limit}`;
    if (preset) {
      url += `&preset=${preset}`;
    }
    if (category) {
      url += `&category=${category}`;
    }
    return this.http.get<{ reels: ReelDocument[]; total: number; preset: string; category?: string }>(url);
  }

  getReelById(id: string): Observable<ReelDocument> {
    return this.http.get<ReelDocument>(`${this.baseUrl}/reels/${id}`);
  }

  recordInteraction(payload: {
    sessionId: string;
    reelId: string;
    action: string;
    watchTimeSeconds: number;
    totalDurationSeconds: number;
    didLike?: boolean;
    didSave?: boolean;
    didRewatch?: boolean;
  }): Observable<{ success: boolean; interactionId: string; totalSessionInteractions: number }> {
    return this.http.post<{ success: boolean; interactionId: string; totalSessionInteractions: number }>(
      `${this.baseUrl}/interactions/record`,
      payload
    );
  }

  runPipeline(sessionId: string, triggerReelId?: string, preset?: string, interactions?: ReelInteraction[]): Observable<PipelineExecutionResult> {
    return this.http.post<PipelineExecutionResult>(
      `${this.baseUrl}/pipeline/analyze`,
      { sessionId, triggerReelId, preset, interactions }
    );
  }

  getInterestGraph(sessionId: string): Observable<InterestGraph> {
    return this.http.get<InterestGraph>(`${this.baseUrl}/sessions/${sessionId}/graph`);
  }

  checkHealth(): Observable<{ status: string; geminiConfigured: boolean }> {
    return this.http.get<{ status: string; geminiConfigured: boolean }>(`${this.baseUrl}/health`);
  }
}
