import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SessionService } from '../../core/services/session.service';
import { ReelCardComponent } from './reel-card.component';
import { ReelInteraction } from '../../core/models/reel.model';

@Component({
  selector: 'app-feed',
  standalone: true,
  imports: [CommonModule, ReelCardComponent],
  template: `
    <div class="feed-layout-container">
      <!-- Left Column: Context & Presets -->
      <aside class="sidebar-panel left-panel">
        <div class="panel-card scenario-card">
          <div class="card-badge">
            <span class="material-symbols-outlined">psychology_alt</span>
            <span>Scenario Intelligence</span>
          </div>
          <h3>Prompt Wars Problem</h3>
          <p class="desc">
            Students scroll through short-form content. Standard algorithms trap them in keyword loops.
          </p>

          <div class="trap-explainer">
            <div class="trap-title">
              <span class="material-symbols-outlined icon">warning</span>
              <span>The Built-in Trap Scenario</span>
            </div>
            <p class="trap-body">
              Watching <em>Java Memes</em>, <em>Google SWE Vlogs</em>, <em>LeetCode Jokes</em>, and <em>MacBook Benchmarks</em>.
            </p>
            <ul class="trap-contrast">
              <li class="bad">
                <span class="material-symbols-outlined icon">cancel</span>
                <span><strong>Shallow Algorithm:</strong> Recommends more Java memes.</span>
              </li>
              <li class="good">
                <span class="material-symbols-outlined icon">check_circle</span>
                <span><strong>ReelMind Agent:</strong> Infers <em>Software Engineering & Systems Architecture</em>.</span>
              </li>
            </ul>
          </div>

          <!-- Quick Presets -->
          <div class="presets-section">
            <label class="section-label">Competition Presets:</label>
            <div class="preset-buttons">
              <button 
                class="preset-btn" 
                [class.active]="session.activePreset() === 'trap_scenario'"
                (click)="session.selectPreset('trap_scenario')">
                <span class="material-symbols-outlined">track_changes</span>
                <span>1. Official Trap Scenario (Java -> SWE)</span>
              </button>
              <button 
                class="preset-btn" 
                [class.active]="session.activePreset() === 'ai_explorer'"
                (click)="session.selectPreset('ai_explorer')">
                <span class="material-symbols-outlined">neurology</span>
                <span>2. AI & Data Science Explorer</span>
              </button>
              <button 
                class="preset-btn" 
                [class.active]="session.activePreset() === 'sandbox'"
                (click)="session.selectPreset('sandbox')">
                <span class="material-symbols-outlined">science</span>
                <span>3. Interactive Custom Sandbox</span>
              </button>
            </div>
          </div>
        </div>
      </aside>

      <!-- Center Column: Simulated Vertical Video Stream -->
      <main class="feed-main-stage">
        <!-- Category Filter Chips Bar -->
        <div class="category-filters-bar">
          <button 
            class="cat-chip" 
            [class.active]="session.activeCategory() === 'all'"
            (click)="session.setCategory('all')">
            All ({{ session.feedReels().length }})
          </button>
          <button 
            class="cat-chip" 
            [class.active]="session.activeCategory() === 'vlog'"
            (click)="session.setCategory('vlog')">
            👨‍💻 SWE Vlogs
          </button>
          <button 
            class="cat-chip" 
            [class.active]="session.activeCategory() === 'systems'"
            (click)="session.setCategory('systems')">
            ⚡ Cloud & Systems
          </button>
          <button 
            class="cat-chip" 
            [class.active]="session.activeCategory() === 'ai'"
            (click)="session.setCategory('ai')">
            🤖 AI & ML
          </button>
          <button 
            class="cat-chip" 
            [class.active]="session.activeCategory() === 'hardware'"
            (click)="session.setCategory('hardware')">
            💻 Hardware
          </button>
          <button 
            class="cat-chip" 
            [class.active]="session.activeCategory() === 'security'"
            (click)="session.setCategory('security')">
            🔒 Security
          </button>
          <button 
            class="cat-chip" 
            [class.active]="session.activeCategory() === 'comedy'"
            (click)="session.setCategory('comedy')">
            🎭 Dev Comedy
          </button>
        </div>

        <div class="feed-header-controls">
          <div class="reel-counter">
            Reel <strong>{{ session.activeReelIndex() + 1 }}</strong> of <strong>{{ session.feedReels().length }}</strong>
          </div>
          <div class="feed-nav-arrows">
            <button class="nav-arrow" (click)="session.prevReel()" [disabled]="session.activeReelIndex() === 0">
              <span class="material-symbols-outlined">arrow_upward</span>
            </button>
            <button class="nav-arrow" (click)="session.nextReel()" [disabled]="session.activeReelIndex() >= session.feedReels().length - 1">
              <span class="material-symbols-outlined">arrow_downward</span>
            </button>
          </div>
        </div>

        <div class="reel-viewport" *ngIf="session.activeReel() as reel">
          <app-reel-card [reel]="reel"></app-reel-card>
        </div>

        <!-- Big Glowing Action Button -->
        <div class="cta-container">
          <button 
            class="analyze-cta-btn" 
            [disabled]="!session.canAnalyze()"
            (click)="session.triggerAnalysis()">
            <span class="material-symbols-outlined icon">psychology</span>
            <span>Analyze My Scroll & Infer Tech Interest</span>
            <span class="material-symbols-outlined arrow">arrow_forward</span>
          </button>
        </div>
      </main>

      <!-- Right Column: Live Session Interaction & Telemetry Matrix -->
      <aside class="sidebar-panel right-panel">
        <!-- Live Telemetry Matrix -->
        <div class="panel-card telemetry-card">
          <div class="card-badge green">
            <span class="material-symbols-outlined">speed</span>
            <span>Real-Time Interaction Telemetry</span>
          </div>
          <h3>Session Engagement Signals</h3>
          <p class="desc">
            Active signals analyzed by Stage 1 & 2 agents:
          </p>

          <div class="interaction-list">
            <div 
              class="interaction-row" 
              *ngFor="let reel of session.feedReels(); let idx = index"
              [class.active]="idx === session.activeReelIndex()">
              <div class="row-left">
                <span class="row-num">{{ idx + 1 }}</span>
                <div class="row-info">
                  <span class="row-title">{{ reel.title }}</span>
                  <span class="row-category">{{ reel.category }}</span>
                </div>
              </div>

              <div class="row-signals">
                <span 
                  class="signal-icon like" 
                  [class.on]="session.getInteraction(reel.id)?.didLike"
                  title="Liked (+0.35)">
                  <span class="material-symbols-outlined">favorite</span>
                </span>
                <span 
                  class="signal-icon rewatch" 
                  [class.on]="session.getInteraction(reel.id)?.didRewatch"
                  title="Rewatched (+0.40)">
                  <span class="material-symbols-outlined">replay</span>
                </span>
                <span 
                  class="signal-icon save" 
                  [class.on]="session.getInteraction(reel.id)?.didSave"
                  title="Saved (+0.45)">
                  <span class="material-symbols-outlined">bookmark</span>
                </span>
              </div>
            </div>
          </div>

          <!-- Interaction Weight Formula Explanation -->
          <div class="weight-formula-box">
            <span class="f-label">Weighted Signal Formula:</span>
            <code>Weight = (Like ? +0.35 : 0) + (Save ? +0.45 : 0) + (Rewatch ? +0.40 : 0) + (WatchRate * 0.2)</code>
          </div>
        </div>

        <!-- System Architecture Spec -->
        <div class="panel-card spec-card">
          <div class="card-badge">
            <span class="material-symbols-outlined">layers</span>
            <span>Agentic Reasoning Architecture</span>
          </div>
          <div class="tech-spec-grid">
            <div class="spec-item">
              <span class="spec-label">Stage 1: Reel Understanding</span>
              <span class="spec-val">Gemini Flash</span>
            </div>
            <div class="spec-item">
              <span class="spec-label">Stage 2: Latent Inference</span>
              <span class="spec-val">Gemini Pro (Core)</span>
            </div>
            <div class="spec-item">
              <span class="spec-label">Stage 3: Candidate Retrieval</span>
              <span class="spec-val">YouTube Data API v3</span>
            </div>
            <div class="spec-item">
              <span class="spec-label">Stage 4: Quality & Anti-Hype</span>
              <span class="spec-val">Gemini Flash</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  `,
  styles: [`
    .feed-layout-container {
      display: grid;
      grid-template-columns: 320px 1fr 340px;
      gap: 24px;
      max-width: 1400px;
      margin: 0 auto;
      padding: 24px;
      min-height: calc(100vh - 72px);
    }

    .sidebar-panel {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .panel-card {
      background: #FFFFFF;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 16px;
      padding: 20px;
      box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
      display: flex;
      flex-direction: column;
      gap: 12px;

      h3 {
        font-size: 1.1rem;
        font-weight: 700;
        color: var(--gm-text-primary);
        letter-spacing: -0.01em;
      }

      .desc {
        font-size: 0.82rem;
        color: var(--gm-text-secondary);
        line-height: 1.45;
      }
    }

    .card-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      background: #EFF6FF;
      border: 1px solid #BFDBFE;
      border-radius: 20px;
      font-size: 0.72rem;
      font-weight: 700;
      color: #1D4ED8;
      width: fit-content;

      span.material-symbols-outlined { font-size: 14px; }

      &.green {
        background: #ECFDF5;
        border-color: #A7F3D0;
        color: #059669;
      }
    }

    .trap-explainer {
      background: #F8FAFC;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 12px;
      padding: 14px;

      .trap-title {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 0.8rem;
        font-weight: 700;
        color: #D97706;
        margin-bottom: 6px;
        .icon { font-size: 16px; }
      }

      .trap-body {
        font-size: 0.78rem;
        color: var(--gm-text-secondary);
        margin-bottom: 10px;
      }
    }

    .trap-contrast {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 6px;

      li {
        display: flex;
        align-items: flex-start;
        gap: 6px;
        font-size: 0.74rem;
        line-height: 1.35;
        .icon { font-size: 15px; margin-top: 1px; flex-shrink: 0; }

        &.bad {
          color: #991B1B;
          .icon { color: #DC2626; }
        }

        &.good {
          color: #065F46;
          .icon { color: #059669; }
        }
      }
    }

    .presets-section {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-top: 4px;

      .section-label {
        font-size: 0.72rem;
        font-weight: 700;
        color: var(--gm-text-muted);
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }

      .preset-buttons {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .preset-btn {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 12px;
        background: #F8FAFC;
        border: 1px solid var(--gm-border-subtle);
        border-radius: 10px;
        color: var(--gm-text-secondary);
        font-size: 0.78rem;
        font-weight: 600;
        text-align: left;
        cursor: pointer;
        transition: all 0.15s;

        span.material-symbols-outlined { font-size: 18px; color: var(--gm-text-muted); }

        &:hover {
          background: #EFF6FF;
          color: #1D4ED8;
          border-color: #BFDBFE;
          span.material-symbols-outlined { color: #1D4ED8; }
        }

        &.active {
          background: #EFF6FF;
          border-color: #1D4ED8;
          color: #1D4ED8;
          font-weight: 700;
          span.material-symbols-outlined { color: #1D4ED8; }
        }
      }
    }

    /* Category Filter Chips Bar */
    .category-filters-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 12px;
      justify-content: center;
    }

    .cat-chip {
      padding: 6px 12px;
      border-radius: 16px;
      border: 1px solid var(--gm-border-subtle);
      background: #FFFFFF;
      color: var(--gm-text-secondary);
      font-size: 0.75rem;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
      transition: all 0.15s;

      &:hover {
        background: #F1F5F9;
        color: var(--gm-text-primary);
      }

      &.active {
        background: #1D4ED8;
        color: white;
        border-color: #1D4ED8;
        box-shadow: 0 2px 6px rgba(29, 78, 216, 0.25);
      }
    }

    .feed-main-stage {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
    }

    .feed-header-controls {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      max-width: 380px;

      .reel-counter {
        font-size: 0.8rem;
        color: var(--gm-text-muted);
        strong { color: var(--gm-text-primary); }
      }

      .feed-nav-arrows {
        display: flex;
        gap: 6px;

        .nav-arrow {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: #FFFFFF;
          border: 1px solid var(--gm-border-subtle);
          color: var(--gm-text-secondary);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.15s;

          &:hover:not(:disabled) {
            background: #F1F5F9;
            color: #1D4ED8;
          }

          &:disabled {
            opacity: 0.4;
            cursor: not-allowed;
          }
        }
      }
    }

    .reel-viewport {
      width: 100%;
      display: flex;
      justify-content: center;
    }

    .cta-container {
      width: 100%;
      max-width: 380px;
    }

    .analyze-cta-btn {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 14px 20px;
      background: #1D4ED8;
      color: white;
      border: none;
      border-radius: 14px;
      font-size: 0.88rem;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 4px 14px rgba(29, 78, 216, 0.3);
      transition: all 0.2s;

      .icon { font-size: 20px; }
      .arrow { font-size: 18px; margin-left: 2px; }

      &:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(29, 78, 216, 0.4);
      }

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
        box-shadow: none;
      }
    }

    .interaction-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-height: 280px;
      overflow-y: auto;
    }

    .interaction-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 10px;
      background: #F8FAFC;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 8px;
      gap: 8px;

      &.active {
        border-color: #1D4ED8;
        background: #EFF6FF;
      }

      .row-left {
        display: flex;
        align-items: center;
        gap: 8px;
        overflow: hidden;
      }

      .row-num {
        font-family: var(--font-mono);
        font-size: 0.72rem;
        font-weight: 700;
        color: var(--gm-text-muted);
        width: 14px;
      }

      .row-info {
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }

      .row-title {
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--gm-text-primary);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .row-category {
        font-size: 0.65rem;
        color: var(--gm-text-muted);
      }

      .row-signals {
        display: flex;
        gap: 4px;
        flex-shrink: 0;
      }

      .signal-icon {
        width: 22px;
        height: 22px;
        border-radius: 4px;
        background: #E2E8F0;
        color: #94A3B8;
        display: flex;
        align-items: center;
        justify-content: center;
        span { font-size: 13px; }

        &.like.on { background: #FEE2E2; color: #DC2626; }
        &.rewatch.on { background: #DCFCE7; color: #059669; }
        &.save.on { background: #FEF3C7; color: #D97706; }
      }
    }

    .weight-formula-box {
      background: #F8FAFC;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 8px;
      padding: 10px;
      display: flex;
      flex-direction: column;
      gap: 4px;

      .f-label { font-size: 0.68rem; font-weight: 700; color: var(--gm-text-muted); }
      code { font-family: var(--font-mono); font-size: 0.62rem; color: #1D4ED8; }
    }

    .tech-spec-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;

      .spec-item {
        display: flex;
        flex-direction: column;
        gap: 2px;
        background: #F8FAFC;
        border: 1px solid var(--gm-border-subtle);
        padding: 8px;
        border-radius: 8px;

        .spec-label { font-size: 0.65rem; color: var(--gm-text-muted); }
        .spec-val { font-size: 0.72rem; font-weight: 700; color: var(--gm-text-primary); }
      }
    }

    @media (max-width: 1200px) {
      .feed-layout-container {
        grid-template-columns: 1fr;
      }
      .sidebar-panel {
        display: none;
      }
    }
  `]
})
export class FeedComponent {
  session = inject(SessionService);
}
