import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SessionService } from '../../core/services/session.service';

@Component({
  selector: 'app-pipeline-inspector',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="thinking-room-container">
      <div class="thinking-header">
        <div class="header-badge">
          <span class="material-symbols-outlined icon">psychology</span>
          <span>Google ReelMind AI Thinking Room</span>
        </div>
        <h2>Multi-Stage Agentic Reasoning Stream</h2>
        <p class="header-desc">
          Watch Gemini synthesize your interaction history, query YouTube Data API v3 for real short-form candidates, and audit technical depth vs clickbait hype.
        </p>
      </div>

      <!-- Stepper Pipeline View -->
      <div class="pipeline-stepper">
        <!-- Stage 1: Reel Understanding -->
        <div class="stage-step" [ngClass]="getStepClass(1)">
          <div class="step-indicator">
            <div class="circle">
              <span class="material-symbols-outlined" *ngIf="session.currentStageIndex() > 1">check</span>
              <span *ngIf="session.currentStageIndex() <= 1">1</span>
            </div>
            <div class="line"></div>
          </div>
          <div class="step-content-card">
            <div class="card-head">
              <div class="stage-meta">
                <span class="model-tag flash">Gemini Flash</span>
                <span class="temp">Temp 0.2</span>
              </div>
              <span class="stage-name">Stage 1: Multi-Reel Content Understanding</span>
            </div>
            <p class="stage-desc">Extracts semantic topics, developer culture cues, technical depth, and tone from transcripts.</p>
            <div class="stage-output-preview" *ngIf="session.currentStageIndex() >= 1">
              <div class="status-pill" [class.done]="session.currentStageIndex() > 1">
                <span class="spinner-tiny" *ngIf="session.currentStageIndex() === 1"></span>
                <span>{{ session.currentStageIndex() > 1 ? 'Parsed ' + session.interactions().length + ' reels successfully' : 'Analyzing transcripts & creator tone...' }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Stage 2: Latent Interest Inference -->
        <div class="stage-step" [ngClass]="getStepClass(2)">
          <div class="step-indicator">
            <div class="circle">
              <span class="material-symbols-outlined" *ngIf="session.currentStageIndex() > 2">check</span>
              <span *ngIf="session.currentStageIndex() <= 2">2</span>
            </div>
            <div class="line"></div>
          </div>
          <div class="step-content-card highlight-core">
            <div class="card-head">
              <div class="stage-meta">
                <span class="model-tag pro">Gemini Pro</span>
                <span class="temp">Temp 0.3</span>
                <span class="core-tag">🔥 CORE REASONING</span>
              </div>
              <span class="stage-name">Stage 2: Multi-Touchpoint Latent Interest Inference</span>
            </div>
            <p class="stage-desc">Synthesizes cross-reel patterns (Java meme + SWE lifestyle + interview joke + laptop test) into a broader career vector.</p>
            <div class="stage-output-preview" *ngIf="session.currentStageIndex() >= 2">
              <div class="status-pill" [class.done]="session.currentStageIndex() > 2">
                <span class="spinner-tiny" *ngIf="session.currentStageIndex() === 2"></span>
                <span>{{ session.currentStageIndex() > 2 ? 'Inferred Latent Interest: ' + (session.pipelineResult()?.stage2_latentInterest?.inferredLatentInterest || 'Software Engineering & Systems') : 'Cross-synthesizing interaction history...' }}</span>
              </div>
              <div class="evidence-box" *ngIf="session.pipelineResult()?.stage2_latentInterest?.reasoningChain">
                <strong>Synthesized Evidence:</strong>
                <p>{{ session.pipelineResult()?.stage2_latentInterest?.reasoningChain }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Stage 3: Query Planning & YouTube Candidate Retrieval -->
        <div class="stage-step" [ngClass]="getStepClass(3)">
          <div class="step-indicator">
            <div class="circle">
              <span class="material-symbols-outlined" *ngIf="session.currentStageIndex() > 3">check</span>
              <span *ngIf="session.currentStageIndex() <= 3">3</span>
            </div>
            <div class="line"></div>
          </div>
          <div class="step-content-card">
            <div class="card-head">
              <div class="stage-meta">
                <span class="model-tag flash">Gemini Flash</span>
                <span class="yt-badge">YouTube Data API v3</span>
              </div>
              <span class="stage-name">Stage 3: Query Planning & Live YouTube Shorts Retrieval</span>
            </div>
            <p class="stage-desc">Gemini formulates 3-4 adjacent technical search queries and retrieves real YouTube Shorts candidate pools.</p>
            <div class="stage-output-preview" *ngIf="session.currentStageIndex() >= 3">
              <div class="status-pill" [class.done]="session.currentStageIndex() > 3">
                <span class="spinner-tiny" *ngIf="session.currentStageIndex() === 3"></span>
                <span>{{ session.currentStageIndex() > 3 ? 'Retrieved ' + (session.pipelineResult()?.youtubeCandidates?.length || 12) + ' live YouTube candidates across ' + (session.pipelineResult()?.queryPlan?.searchQueries?.length || 4) + ' search intents' : 'Querying YouTube Data API v3 for candidate shorts...' }}</span>
              </div>
              <div class="queries-box" *ngIf="session.pipelineResult()?.queryPlan?.searchQueries">
                <span class="q-label">Planned Queries:</span>
                <span class="q-chip" *ngFor="let q of session.pipelineResult()?.queryPlan?.searchQueries">"{{ q }}"</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Stage 4: Anti-Hype Judge & Quality Ranking -->
        <div class="stage-step" [ngClass]="getStepClass(4)">
          <div class="step-indicator">
            <div class="circle">
              <span class="material-symbols-outlined" *ngIf="session.currentStageIndex() >= 5">check</span>
              <span *ngIf="session.currentStageIndex() < 5">4</span>
            </div>
          </div>
          <div class="step-content-card">
            <div class="card-head">
              <div class="stage-meta">
                <span class="model-tag flash">Gemini Flash</span>
                <span class="temp">Temp 0.1</span>
              </div>
              <span class="stage-name">Stage 4: 8-Factor Quality & Anti-Hype Judge</span>
            </div>
            <p class="stage-desc">Audits candidate educational depth, penalizes clickbait listicles, and selects champion YouTube video.</p>
            <div class="stage-output-preview" *ngIf="session.currentStageIndex() >= 4">
              <div class="status-pill" [class.done]="session.currentStageIndex() >= 5">
                <span class="spinner-tiny" *ngIf="session.currentStageIndex() === 4"></span>
                <span>{{ session.currentStageIndex() >= 5 ? 'Approved Champion: ' + (session.pipelineResult()?.promptWarsPayload?.recommendedTechReel || 'System Design & Scalability') : 'Evaluating 8-factor quality rubrics & filtering hype...' }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Action Footer -->
      <div class="thinking-footer" *ngIf="session.pipelineResult()">
        <button class="view-rec-btn" (click)="session.setView('recommendation')">
          <span class="material-symbols-outlined">verified</span>
          <span>View Official Recommendation & Prompt Wars Output</span>
          <span class="material-symbols-outlined">arrow_forward</span>
        </button>

        <button class="view-graph-btn" (click)="session.setView('graph')">
          <span class="material-symbols-outlined">hub</span>
          <span>Explore Topological Interest Graph</span>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .thinking-room-container {
      max-width: 920px;
      margin: 0 auto;
      padding: 32px 24px;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .thinking-header {
      text-align: center;
      .header-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: #EFF6FF;
        color: #1D4ED8;
        border: 1px solid #BFDBFE;
        padding: 4px 12px;
        border-radius: 16px;
        font-size: 0.8rem;
        font-weight: 700;
        margin-bottom: 12px;
      }
      h2 {
        font-size: 1.6rem;
        font-weight: 800;
        color: var(--gm-text-primary);
        letter-spacing: -0.02em;
        margin-bottom: 8px;
      }
      .header-desc {
        font-size: 0.9rem;
        color: var(--gm-text-secondary);
        max-width: 680px;
        margin: 0 auto;
        line-height: 1.5;
      }
    }

    .pipeline-stepper {
      display: flex;
      flex-direction: column;
      gap: 16px;
      margin-top: 12px;
    }

    .stage-step {
      display: flex;
      gap: 18px;
      opacity: 0.55;
      transition: all 0.3s ease;

      &.active {
        opacity: 1;
        .circle {
          background: #1D4ED8;
          color: white;
          border-color: #1D4ED8;
          box-shadow: 0 0 12px rgba(29, 78, 216, 0.35);
        }
        .step-content-card {
          border-color: #1D4ED8;
          background: #FFFFFF;
          box-shadow: 0 4px 16px rgba(29, 78, 216, 0.08);
        }
      }

      &.completed {
        opacity: 1;
        .circle {
          background: #059669;
          color: white;
          border-color: #059669;
        }
        .line {
          background: #059669;
        }
        .step-content-card {
          background: #FFFFFF;
        }
      }
    }

    .step-indicator {
      display: flex;
      flex-direction: column;
      align-items: center;

      .circle {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: #FFFFFF;
        border: 2px solid var(--gm-border-subtle);
        color: var(--gm-text-secondary);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.85rem;
        font-weight: 700;
        z-index: 2;
        transition: all 0.25s;

        span.material-symbols-outlined { font-size: 20px; }
      }

      .line {
        width: 2px;
        flex: 1;
        background: var(--gm-border-subtle);
        margin: 6px 0;
        transition: all 0.25s;
      }
    }

    .step-content-card {
      flex: 1;
      background: #FFFFFF;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 16px;
      padding: 18px 20px;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);
      transition: all 0.25s;

      &.highlight-core {
        border-color: #FDE68A;
      }

      .card-head {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin-bottom: 8px;
      }

      .stage-meta {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .model-tag {
        font-size: 0.68rem;
        font-weight: 700;
        padding: 2px 8px;
        border-radius: 6px;
        &.flash { background: #EFF6FF; color: #1D4ED8; border: 1px solid #BFDBFE; }
        &.pro { background: #ECFDF5; color: #059669; border: 1px solid #A7F3D0; }
      }

      .yt-badge {
        font-size: 0.68rem;
        font-weight: 800;
        padding: 2px 8px;
        border-radius: 6px;
        background: #FEF2F2;
        color: #DC2626;
        border: 1px solid #FECACA;
      }

      .temp {
        font-family: var(--font-mono);
        font-size: 0.68rem;
        color: var(--gm-text-muted);
      }

      .core-tag {
        font-size: 0.68rem;
        font-weight: 800;
        background: #FFFBEB;
        color: #D97706;
        border: 1px solid #FDE68A;
        padding: 2px 8px;
        border-radius: 6px;
      }

      .stage-name {
        font-size: 1rem;
        font-weight: 700;
        color: var(--gm-text-primary);
      }

      .stage-desc {
        font-size: 0.82rem;
        color: var(--gm-text-secondary);
        margin-bottom: 12px;
      }
    }

    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: #F8FAFC;
      border: 1px solid var(--gm-border-subtle);
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 0.75rem;
      color: var(--gm-text-secondary);

      &.done {
        color: #059669;
        border-color: #A7F3D0;
        background: #ECFDF5;
        font-weight: 600;
      }
    }

    .spinner-tiny {
      width: 14px;
      height: 14px;
      border: 2px solid rgba(29, 78, 216, 0.2);
      border-top-color: #1D4ED8;
      border-radius: 50%;
      animation: spin-slow 0.8s linear infinite;
    }

    .evidence-box {
      margin-top: 12px;
      padding: 12px;
      border-radius: 8px;
      background: #FFFBEB;
      border: 1px solid #FDE68A;
      font-size: 0.78rem;

      strong {
        color: #B45309;
        display: block;
        margin-bottom: 4px;
      }

      p {
        color: #78350F;
        line-height: 1.45;
      }
    }

    .queries-box {
      margin-top: 10px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      font-size: 0.75rem;

      .q-label {
        color: var(--gm-text-muted);
        font-weight: 600;
      }

      .q-chip {
        background: #EFF6FF;
        color: #1D4ED8;
        border: 1px solid #BFDBFE;
        padding: 3px 8px;
        border-radius: 6px;
        font-family: var(--font-mono);
        font-size: 0.7rem;
      }
    }

    .thinking-footer {
      display: flex;
      gap: 16px;
      justify-content: center;
      margin-top: 16px;
    }

    .view-rec-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 24px;
      background: #1D4ED8;
      border: none;
      border-radius: 12px;
      color: white;
      font-size: 0.88rem;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 4px 14px rgba(29, 78, 216, 0.25);
      transition: all 0.2s;

      &:hover {
        transform: translateY(-2px);
      }
    }

    .view-graph-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 20px;
      background: #FFFFFF;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 12px;
      color: var(--gm-text-primary);
      font-size: 0.88rem;
      font-weight: 600;
      cursor: pointer;
      box-shadow: var(--shadow-sm);
      transition: all 0.2s;

      &:hover {
        background: #F1F5F9;
        color: #1D4ED8;
      }
    }
  `]
})
export class PipelineInspectorComponent {
  session = inject(SessionService);

  getStepClass(stepIndex: number): string {
    const current = this.session.currentStageIndex();
    if (current === stepIndex) return 'active';
    if (current > stepIndex) return 'completed';
    return 'pending';
  }
}
