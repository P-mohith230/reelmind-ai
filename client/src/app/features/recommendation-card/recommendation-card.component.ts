import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SessionService } from '../../core/services/session.service';
import { PromptWarsOutput, QualityEvaluationOutput } from '../../core/models/reel.model';

@Component({
  selector: 'app-recommendation-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="rec-view-container" *ngIf="session.pipelineResult() as result; else noResult" role="region" aria-label="AI Recommendation Result">
      <!-- Top Banner -->
      <div class="result-hero-banner">
        <div class="hero-left">
          <div class="status-pill verified">
            <span class="material-symbols-outlined">verified</span>
            <span>Reasoning Pipeline Complete</span>
          </div>
          <div class="yt-live-tag" *ngIf="result.promptWarsPayload.isLiveYouTube">
            <span class="dot-red"></span>
            <span>Live YouTube Shorts Candidate</span>
          </div>
          <h2>AI Latent Interest & Recommendation</h2>
          <p class="sub-txt">Bypassed surface keyword matching • Filtered empty clickbait • Structured for Prompt Wars</p>
        </div>

        <div class="hero-actions">
          <button class="copy-btn" (click)="copyPromptWarsOutput(result.promptWarsPayload)">
            <span class="material-symbols-outlined">{{ isCopied() ? 'done' : 'content_copy' }}</span>
            <span>{{ isCopied() ? 'Copied to Clipboard!' : 'Copy Prompt Wars Output' }}</span>
          </button>
        </div>
      </div>

      <!-- Main Dual Layout -->
      <div class="content-grid">
        <!-- Left: Official Prompt Wars Standardized Output Box -->
        <div class="output-card-box">
          <div class="card-header">
            <span class="prompt-wars-tag">🎯 OFFICIAL PROMPT WARS OUTPUT</span>
            <span class="conf-badge" [ngClass]="result.promptWarsPayload.confidence.toLowerCase()">
              {{ result.promptWarsPayload.confidence }} Confidence
            </span>
          </div>

          <div class="formatted-output-body">
            <!-- 1. Current Reel Reference -->
            <div class="field-block">
              <span class="field-label">CURRENT REEL:</span>
              <div class="field-value ref">{{ result.promptWarsPayload.currentReel }}</div>
            </div>

            <!-- 2. Interest Detected -->
            <div class="field-block highlight-interest">
              <span class="field-label">INTEREST DETECTED:</span>
              <div class="field-value interest-txt">{{ result.promptWarsPayload.interestDetected }}</div>
            </div>

            <!-- 3. Why Evidence -->
            <div class="field-block">
              <span class="field-label">WHY:</span>
              <div class="field-value why-txt">{{ result.promptWarsPayload.why }}</div>
            </div>

            <!-- 4. Recommended Tech Reel (With YouTube Video Card) -->
            <div class="field-block highlight-rec">
              <span class="field-label">RECOMMENDED TECH REEL:</span>
              <div class="field-value rec-title">"{{ result.promptWarsPayload.recommendedTechReel }}"</div>

              <!-- Live YouTube Video Embed/Card -->
              <div class="yt-video-card" *ngIf="result.promptWarsPayload.youtubeVideoUrl">
                <div class="yt-thumb-box" *ngIf="result.promptWarsPayload.youtubeThumbnailUrl">
                  <img [src]="result.promptWarsPayload.youtubeThumbnailUrl" [alt]="'Thumbnail for recommended video: ' + result.promptWarsPayload.recommendedTechReel" class="yt-thumb-img" />
                  <span class="yt-shorts-pill">Shorts</span>
                </div>
                <div class="yt-card-info">
                  <div class="yt-channel">
                    <span class="material-symbols-outlined icon">smart_display</span>
                    <span>{{ result.promptWarsPayload.youtubeChannelTitle || 'YouTube Creator' }}</span>
                  </div>
                  <div class="yt-stats" *ngIf="result.promptWarsPayload.youtubeViewCount">
                    <span class="material-symbols-outlined">visibility</span>
                    <span>{{ formatViews(result.promptWarsPayload.youtubeViewCount) }} views</span>
                  </div>
                  <a [href]="result.promptWarsPayload.youtubeVideoUrl" target="_blank" rel="noopener noreferrer" class="yt-watch-btn" aria-label="Watch recommended video on YouTube Shorts">
                    <span class="material-symbols-outlined">play_arrow</span>
                    <span>Watch on YouTube Shorts</span>
                    <span class="material-symbols-outlined ext">open_in_new</span>
                  </a>
                </div>
              </div>
            </div>

            <!-- 5. Category & Metadata Bar -->
            <div class="meta-row">
              <div class="meta-pill category">
                <span class="pill-label">CATEGORY:</span>
                <span class="pill-val">{{ result.promptWarsPayload.category }}</span>
              </div>
              <div class="meta-pill difficulty">
                <span class="pill-label">DIFFICULTY:</span>
                <span class="pill-val">{{ result.promptWarsPayload.difficulty }}</span>
              </div>
              <div class="meta-pill confidence">
                <span class="pill-label">CONFIDENCE:</span>
                <span class="pill-val">{{ result.promptWarsPayload.confidence }}</span>
              </div>
            </div>

            <!-- 6. Why This Recommendation -->
            <div class="field-block">
              <span class="field-label">WHY THIS RECOMMENDATION:</span>
              <div class="field-value bridge-txt">{{ result.promptWarsPayload.whyThisRecommendation }}</div>
            </div>
          </div>
        </div>

        <!-- Right Column: Anti-Hype Judge Audit & YouTube Candidate Pool -->
        <div class="audit-column">
          <!-- Anti-Hype Score Gauge -->
          <div class="audit-card hype-meter-card">
            <div class="card-head">
              <span class="material-symbols-outlined icon">shield</span>
              <span>Anti-Hype & Quality Evaluation</span>
            </div>
            
            <div class="score-meters">
              <div class="meter-item">
                <div class="meter-header">
                  <span>Hype Score (Lower is better):</span>
                  <span class="val clean">{{ (result.auditTelemetry.championHypeScore * 100).toFixed(0) }}% Clean</span>
                </div>
                <div class="meter-track" role="progressbar" [attr.aria-valuenow]="(result.auditTelemetry.championHypeScore * 100).toFixed(0)" aria-valuemin="0" aria-valuemax="100" aria-label="Anti-Hype cleanliness score">
                  <div class="meter-fill clean" [style.width.%]="result.auditTelemetry.championHypeScore * 100"></div>
                </div>
              </div>

              <div class="meter-item">
                <div class="meter-header">
                  <span>Technical Depth:</span>
                  <span class="val depth">{{ (result.auditTelemetry.championDepthScore * 100).toFixed(0) }}% Rigor</span>
                </div>
                <div class="meter-track" role="progressbar" [attr.aria-valuenow]="(result.auditTelemetry.championDepthScore * 100).toFixed(0)" aria-valuemin="0" aria-valuemax="100" aria-label="Technical depth rigor score">
                  <div class="meter-fill depth" [style.width.%]="result.auditTelemetry.championDepthScore * 100"></div>
                </div>
              </div>
            </div>

            <div class="trap-resolved-badge" *ngIf="result.auditTelemetry.trapSuccessfullyResolved">
              <span class="material-symbols-outlined">check_circle</span>
              <span>Built-in Trap Resolved: Inferred Software Engineering rather than repeating Java meme.</span>
            </div>
          </div>

          <!-- YouTube Candidates Pool Evaluated -->
          <div class="audit-card candidates-card">
            <div class="card-head">
              <span class="material-symbols-outlined icon">fact_check</span>
              <span>Live YouTube Candidate Pool ({{ result.stage4_evaluations.length }})</span>
            </div>

            <div class="candidates-list">
              <div 
                class="candidate-row" 
                *ngFor="let cand of result.stage4_evaluations.slice(0, 5)"
                [class.approved]="cand.isApproved"
                [class.rejected]="!cand.isApproved">
                
                <div class="cand-header">
                  <span class="status-icon material-symbols-outlined">
                    {{ cand.isApproved ? 'check_circle' : 'cancel' }}
                  </span>
                  <span class="cand-title">{{ cand.title }}</span>
                </div>

                <div class="cand-scores">
                  <span class="score-tag depth">Depth: {{ (cand.technicalDepthScore * 100).toFixed(0) }}%</span>
                  <span class="score-tag hype" [class.danger]="cand.hypeScore > 0.5">Hype: {{ (cand.hypeScore * 100).toFixed(0) }}%</span>
                  <span class="score-tag views" *ngIf="cand.youtubeCandidate?.viewCount">
                    {{ formatViews(cand.youtubeCandidate!.viewCount) }} views
                  </span>
                  <span class="status-badge" [class.app]="cand.isApproved" [class.rej]="!cand.isApproved">
                    {{ cand.isApproved ? 'Approved' : 'Filtered Out' }}
                  </span>
                </div>

                <div class="rej-reason-box" *ngIf="cand.rejectionReason">
                  <strong>Rejection Reason:</strong> {{ cand.rejectionReason }}
                </div>
              </div>
            </div>
          </div>

          <!-- Navigation Links -->
          <div class="quick-nav-box">
            <button class="nav-btn" (click)="session.setView('graph')" aria-label="Navigate to Topological Graph view">
              <span class="material-symbols-outlined">hub</span>
              <span>Explore Topological Graph</span>
            </button>
            <button class="nav-btn" (click)="session.setView('inspector')" aria-label="Navigate to Agent and Prompt Inspector">
              <span class="material-symbols-outlined">terminal</span>
              <span>Inspect Agents & Prompts</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <ng-template #noResult>
      <div class="no-result-container">
        <span class="material-symbols-outlined icon">hourglass_empty</span>
        <h3>No Analysis Result Available</h3>
        <p>Return to the reel stream and click <strong>Analyze My Scroll</strong>.</p>
        <button class="primary-btn" (click)="session.setView('feed')">Back to Feed</button>
      </div>
    </ng-template>
  `,
  styles: [`
    .rec-view-container {
      max-width: 1280px;
      margin: 0 auto;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .result-hero-banner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 16px;
      background: linear-gradient(135deg, #EFF6FF 0%, #FFFFFF 100%);
      border: 1px solid #BFDBFE;
      border-radius: 20px;
      padding: 24px 28px;
      box-shadow: 0 4px 16px rgba(29, 78, 216, 0.06);
    }

    .status-pill.verified {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: #ECFDF5;
      color: #059669;
      border: 1px solid #A7F3D0;
      padding: 4px 12px;
      border-radius: 14px;
      font-size: 0.75rem;
      font-weight: 700;
      margin-bottom: 8px;
      margin-right: 8px;
      span.material-symbols-outlined { font-size: 16px; }
    }

    .yt-live-tag {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: #FEF2F2;
      border: 1px solid #FECACA;
      color: #DC2626;
      padding: 4px 10px;
      border-radius: 14px;
      font-size: 0.75rem;
      font-weight: 700;
      margin-bottom: 8px;

      .dot-red {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #DC2626;
        box-shadow: 0 0 6px rgba(220, 38, 38, 0.4);
      }
    }

    .hero-left h2 {
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--gm-text-primary);
      letter-spacing: -0.01em;
      margin-bottom: 4px;
    }

    .sub-txt {
      font-size: 0.85rem;
      color: var(--gm-text-secondary);
    }

    .copy-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 20px;
      background: #1D4ED8;
      color: white;
      border: none;
      border-radius: 12px;
      font-size: 0.85rem;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(29, 78, 216, 0.25);
      transition: all 0.15s;

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 18px rgba(29, 78, 216, 0.35);
      }
    }

    .content-grid {
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      gap: 24px;
    }

    .output-card-box {
      background: #FFFFFF;
      border: 2px solid #BFDBFE;
      border-radius: 20px;
      padding: 24px;
      box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05);
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid var(--gm-border-subtle);
      padding-bottom: 14px;
    }

    .prompt-wars-tag {
      font-family: var(--font-mono);
      font-size: 0.85rem;
      font-weight: 800;
      color: #1D4ED8;
      letter-spacing: 0.05em;
    }

    .conf-badge {
      font-size: 0.75rem;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 12px;
      &.high { background: #ECFDF5; color: #059669; border: 1px solid #A7F3D0; }
      &.medium { background: #FFFBEB; color: #D97706; border: 1px solid #FDE68A; }
      &.low { background: #FEF2F2; color: #DC2626; border: 1px solid #FECACA; }
    }

    .formatted-output-body {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .field-block {
      display: flex;
      flex-direction: column;
      gap: 4px;

      .field-label {
        font-family: var(--font-mono);
        font-size: 0.72rem;
        font-weight: 700;
        color: var(--gm-text-muted);
        letter-spacing: 0.06em;
      }

      .field-value {
        font-size: 0.9rem;
        color: var(--gm-text-primary);
        line-height: 1.45;

        &.ref {
          font-family: var(--font-mono);
          font-size: 0.78rem;
          color: var(--gm-text-secondary);
          background: #F8FAFC;
          border: 1px solid #E2E8F0;
          padding: 8px 12px;
          border-radius: 8px;
        }

        &.interest-txt {
          font-size: 1.15rem;
          font-weight: 800;
          color: #B45309;
        }

        &.why-txt, &.bridge-txt {
          font-size: 0.88rem;
          color: var(--gm-text-secondary);
        }

        &.rec-title {
          font-size: 1.15rem;
          font-weight: 800;
          color: #065F46;
        }
      }

      &.highlight-interest {
        background: #FFFBEB;
        border-left: 4px solid #D97706;
        border-radius: 0 8px 8px 0;
        padding: 10px 14px;
      }

      &.highlight-rec {
        background: #ECFDF5;
        border-left: 4px solid #059669;
        border-radius: 0 8px 8px 0;
        padding: 14px;
      }
    }

    /* YouTube Card */
    .yt-video-card {
      display: flex;
      gap: 14px;
      background: #FFFFFF;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 12px;
      padding: 12px;
      margin-top: 10px;
      box-shadow: var(--shadow-sm);
    }

    .yt-thumb-box {
      position: relative;
      width: 120px;
      height: 80px;
      border-radius: 8px;
      overflow: hidden;
      flex-shrink: 0;

      .yt-thumb-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .yt-shorts-pill {
        position: absolute;
        bottom: 4px;
        right: 4px;
        background: #DC2626;
        color: white;
        font-size: 0.6rem;
        font-weight: 800;
        padding: 1px 4px;
        border-radius: 4px;
      }
    }

    .yt-card-info {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 6px;
      flex: 1;

      .yt-channel {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 0.82rem;
        font-weight: 700;
        color: var(--gm-text-primary);
        .icon { font-size: 16px; color: #DC2626; }
      }

      .yt-stats {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 0.72rem;
        color: var(--gm-text-muted);
        span.material-symbols-outlined { font-size: 14px; }
      }

      .yt-watch-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: #DC2626;
        color: white;
        text-decoration: none;
        padding: 6px 12px;
        border-radius: 8px;
        font-size: 0.78rem;
        font-weight: 700;
        width: fit-content;
        transition: all 0.15s;

        span.material-symbols-outlined { font-size: 16px; }
        .ext { font-size: 12px; }

        &:hover {
          background: #B91C1C;
          transform: translateY(-1px);
        }
      }
    }

    .meta-row {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      padding: 10px 0;
      border-top: 1px solid var(--gm-border-subtle);
      border-bottom: 1px solid var(--gm-border-subtle);
    }

    .meta-pill {
      display: flex;
      align-items: center;
      gap: 6px;
      background: #F8FAFC;
      border: 1px solid var(--gm-border-subtle);
      padding: 6px 12px;
      border-radius: 8px;

      .pill-label {
        font-family: var(--font-mono);
        font-size: 0.68rem;
        font-weight: 700;
        color: var(--gm-text-muted);
      }

      .pill-val {
        font-size: 0.82rem;
        font-weight: 700;
        color: var(--gm-text-primary);
      }

      &.category .pill-val { color: #1D4ED8; }
      &.difficulty .pill-val { color: #D97706; }
      &.confidence .pill-val { color: #059669; }
    }

    .audit-column {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .audit-card {
      background: #FFFFFF;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 16px;
      padding: 18px;
      box-shadow: var(--shadow-sm);
    }

    .card-head {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.88rem;
      font-weight: 700;
      color: var(--gm-text-primary);
      margin-bottom: 14px;

      .icon {
        font-size: 18px;
        color: #1D4ED8;
      }
    }

    .score-meters {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-bottom: 14px;
    }

    .meter-item {
      display: flex;
      flex-direction: column;
      gap: 4px;

      .meter-header {
        display: flex;
        justify-content: space-between;
        font-size: 0.75rem;
        color: var(--gm-text-secondary);

        .val.clean { color: #059669; font-weight: 700; }
        .val.depth { color: #1D4ED8; font-weight: 700; }
      }

      .meter-track {
        height: 8px;
        background: #E2E8F0;
        border-radius: 4px;
        overflow: hidden;
      }

      .meter-fill {
        height: 100%;
        border-radius: 4px;
        &.clean { background: #059669; }
        &.depth { background: #1D4ED8; }
      }
    }

    .trap-resolved-badge {
      display: flex;
      align-items: center;
      gap: 8px;
      background: #ECFDF5;
      border: 1px solid #A7F3D0;
      padding: 10px 12px;
      border-radius: 10px;
      font-size: 0.75rem;
      color: #065F46;
      line-height: 1.4;

      span.material-symbols-outlined { font-size: 18px; color: #059669; flex-shrink: 0; }
    }

    .candidates-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .candidate-row {
      background: #F8FAFC;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 10px;
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      gap: 6px;

      &.approved {
        border-color: #A7F3D0;
        background: #F0FDF4;
      }

      &.rejected {
        border-color: #FECACA;
        background: #FEF2F2;
      }

      .cand-header {
        display: flex;
        align-items: center;
        gap: 8px;

        .status-icon {
          font-size: 16px;
        }
      }

      &.approved .status-icon { color: #059669; }
      &.rejected .status-icon { color: #DC2626; }

      .cand-title {
        font-size: 0.8rem;
        font-weight: 600;
        color: var(--gm-text-primary);
      }

      .cand-scores {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }

      .score-tag {
        font-size: 0.65rem;
        background: #FFFFFF;
        border: 1px solid #E2E8F0;
        padding: 2px 6px;
        border-radius: 4px;
        color: var(--gm-text-muted);

        &.danger { color: #DC2626; font-weight: 700; }
        &.views { color: #1D4ED8; font-weight: 600; }
      }

      .status-badge {
        font-size: 0.65rem;
        font-weight: 700;
        padding: 2px 6px;
        border-radius: 4px;
        margin-left: auto;

        &.app { background: #ECFDF5; color: #059669; border: 1px solid #A7F3D0; }
        &.rej { background: #FEF2F2; color: #DC2626; border: 1px solid #FECACA; }
      }

      .rej-reason-box {
        font-size: 0.7rem;
        color: #B91C1C;
        background: #FEE2E2;
        padding: 6px 8px;
        border-radius: 6px;
      }
    }

    .quick-nav-box {
      display: flex;
      gap: 10px;
    }

    .quick-nav-box .nav-btn {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 10px;
      background: #FFFFFF;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 10px;
      color: var(--gm-text-primary);
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
      box-shadow: var(--shadow-sm);
      transition: all 0.15s;

      &:hover {
        background: #F1F5F9;
        color: #1D4ED8;
      }
    }

    .no-result-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 80px 20px;
      text-align: center;
      background: #FFFFFF;
      border-radius: 16px;
      border: 1px solid var(--gm-border-subtle);
      box-shadow: var(--shadow-sm);

      .icon { font-size: 48px; color: var(--gm-text-muted); margin-bottom: 12px; }
      h3 { font-size: 1.1rem; color: var(--gm-text-primary); margin-bottom: 6px; }
      p { font-size: 0.85rem; color: var(--gm-text-secondary); margin-bottom: 16px; }

      .primary-btn {
        padding: 10px 20px;
        background: #1D4ED8;
        color: white;
        border: none;
        border-radius: 10px;
        font-weight: 600;
        cursor: pointer;
      }
    }

    @media (max-width: 960px) {
      .content-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class RecommendationCardComponent {
  session = inject(SessionService);
  isCopied = signal<boolean>(false);

  formatViews(views: number): string {
    if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}M`;
    if (views >= 1_000) return `${(views / 1_000).toFixed(0)}K`;
    return `${views}`;
  }

  copyPromptWarsOutput(payload: PromptWarsOutput) {
    let formatted = `CURRENT REEL: ${payload.currentReel}\n\nINTEREST DETECTED: ${payload.interestDetected}\n\nWHY: ${payload.why}\n\nRECOMMENDED TECH REEL: ${payload.recommendedTechReel}\n\nCATEGORY: ${payload.category}\n\nWHY THIS RECOMMENDATION: ${payload.whyThisRecommendation}\n\nDIFFICULTY: ${payload.difficulty}\n\nCONFIDENCE: ${payload.confidence}`;

    if (payload.youtubeVideoUrl) {
      formatted += `\n\nYOUTUBE LINK: ${payload.youtubeVideoUrl}\nCREATOR: ${payload.youtubeChannelTitle || 'YouTube'}`;
    }

    navigator.clipboard.writeText(formatted).then(() => {
      this.isCopied.set(true);
      setTimeout(() => this.isCopied.set(false), 2500);
    });
  }
}
