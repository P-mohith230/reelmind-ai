import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SessionService } from '../../core/services/session.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <!-- Skip to Content Link for Keyboard Accessibility (WCAG 2.1) -->
    <a href="#main-content" class="skip-link">Skip to main content</a>

    <header class="app-header" role="banner">
      <div class="header-left">
        <div class="brand" (click)="navTo('feed')" tabindex="0" (keydown.enter)="navTo('feed')" role="button" aria-label="Google ReelMind Home">
          <div class="google-dots" aria-hidden="true">
            <span class="dot blue"></span>
            <span class="dot red"></span>
            <span class="dot yellow"></span>
            <span class="dot green"></span>
          </div>
          <div class="brand-text">
            <span class="brand-title">Google <span class="brand-highlight">ReelMind</span></span>
            <span class="brand-subtitle">Understand your scroll. Discover your next tech interest.</span>
          </div>
        </div>
        <div class="competition-badge" aria-label="Google Prompt Wars Prototype">
          <span class="pulse-icon" aria-hidden="true"></span>
          <span>Google Prompt Wars Prototype</span>
        </div>
      </div>

      <nav class="header-nav" role="tablist" aria-label="Main Navigation">
        <button 
          role="tab"
          id="tab-feed"
          aria-controls="panel-feed"
          [attr.aria-selected]="session.activeView() === 'feed'"
          class="nav-btn" 
          [class.active]="session.activeView() === 'feed'"
          (click)="navTo('feed')">
          <span class="material-symbols-outlined icon" aria-hidden="true">play_circle</span>
          <span>Reel Stream</span>
        </button>

        <button 
          role="tab"
          id="tab-analyze"
          aria-controls="panel-analyze"
          [attr.aria-selected]="session.activeView() === 'analyze'"
          class="nav-btn" 
          [class.active]="session.activeView() === 'analyze'"
          (click)="navTo('analyze')">
          <span class="material-symbols-outlined icon" aria-hidden="true">psychology</span>
          <span>Thinking Room</span>
          <span class="badge" *ngIf="session.isAnalyzing()" aria-label="Analysis in progress">Active</span>
        </button>

        <button 
          role="tab"
          id="tab-graph"
          aria-controls="panel-graph"
          [attr.aria-selected]="session.activeView() === 'graph'"
          class="nav-btn" 
          [class.active]="session.activeView() === 'graph'"
          [disabled]="!session.pipelineResult()"
          (click)="navTo('graph')">
          <span class="material-symbols-outlined icon" aria-hidden="true">hub</span>
          <span>Interest Graph</span>
        </button>

        <button 
          role="tab"
          id="tab-recommendation"
          aria-controls="panel-recommendation"
          [attr.aria-selected]="session.activeView() === 'recommendation'"
          class="nav-btn" 
          [class.active]="session.activeView() === 'recommendation'"
          [disabled]="!session.pipelineResult()"
          (click)="navTo('recommendation')">
          <span class="material-symbols-outlined icon" aria-hidden="true">verified</span>
          <span>Recommendation</span>
        </button>

        <button 
          role="tab"
          id="tab-inspector"
          aria-controls="panel-inspector"
          [attr.aria-selected]="session.activeView() === 'inspector'"
          class="nav-btn" 
          [class.active]="session.activeView() === 'inspector'"
          [disabled]="!session.pipelineResult()"
          (click)="navTo('inspector')">
          <span class="material-symbols-outlined icon" aria-hidden="true">terminal</span>
          <span>Judge Audit & Agents</span>
        </button>
      </nav>

      <div class="header-right">
        <div class="preset-selector">
          <label for="preset-select">Preset:</label>
          <select 
            id="preset-select" 
            aria-label="Competition Preset Scenario Selector"
            [value]="session.activePreset()" 
            (change)="onPresetChange($event)">
            <option value="trap_scenario">🎯 Official Trap Scenario (Java -> SWE)</option>
            <option value="ai_explorer">🤖 AI & Data Science Explorer</option>
            <option value="sandbox">🧪 Custom Sandbox</option>
          </select>
        </div>

        <button 
          class="reset-btn" 
          aria-label="Reset Session to Default"
          title="Reset Session" 
          (click)="session.resetSession()">
          <span class="material-symbols-outlined" aria-hidden="true">restart_alt</span>
        </button>
      </div>
    </header>
  `,
  styles: [`
    .app-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 28px;
      background: #FFFFFF;
      border-bottom: 1px solid var(--gm-border-subtle);
      position: sticky;
      top: 0;
      z-index: 100;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 20px;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      cursor: pointer;
      user-select: none;

      .google-dots {
        display: flex;
        gap: 4px;
        .dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          &.blue { background-color: #1D4ED8; }
          &.red { background-color: #DC2626; }
          &.yellow { background-color: #D97706; }
          &.green { background-color: #059669; }
        }
      }

      .brand-text {
        display: flex;
        flex-direction: column;
        
        .brand-title {
          font-size: 1.15rem;
          font-weight: 700;
          color: var(--gm-text-primary);
          letter-spacing: -0.02em;

          .brand-highlight {
            color: #1D4ED8;
            font-weight: 800;
          }
        }

        .brand-subtitle {
          font-size: 0.7rem;
          color: var(--gm-text-muted);
          font-weight: 500;
        }
      }
    }

    .competition-badge {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      background: #EFF6FF;
      border: 1px solid #BFDBFE;
      border-radius: 20px;
      font-size: 0.72rem;
      font-weight: 600;
      color: #1D4ED8;

      .pulse-icon {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #059669;
        box-shadow: 0 0 6px #059669;
      }
    }

    .header-nav {
      display: flex;
      align-items: center;
      gap: 6px;
      background: #F1F5F9;
      padding: 4px;
      border-radius: 12px;
      border: 1px solid var(--gm-border-subtle);

      .nav-btn {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 8px 14px;
        border-radius: 8px;
        border: none;
        background: transparent;
        color: var(--gm-text-secondary);
        font-size: 0.8rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.15s ease-in-out;
        position: relative;

        .icon {
          font-size: 18px;
        }

        &:hover:not(:disabled) {
          color: var(--gm-text-primary);
          background: rgba(255, 255, 255, 0.6);
        }

        &.active {
          background: #FFFFFF;
          color: #1D4ED8;
          font-weight: 700;
          box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
          border: 1px solid var(--gm-border-subtle);
        }

        &:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        .badge {
          background: #059669;
          color: white;
          font-size: 0.6rem;
          padding: 2px 6px;
          border-radius: 10px;
          font-weight: 700;
          text-transform: uppercase;
        }
      }
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .preset-selector {
      display: flex;
      align-items: center;
      gap: 8px;
      background: #F8FAFC;
      border: 1px solid var(--gm-border-subtle);
      padding: 6px 12px;
      border-radius: 10px;

      label {
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--gm-text-muted);
      }

      select {
        background: transparent;
        border: none;
        color: var(--gm-text-primary);
        font-size: 0.78rem;
        font-weight: 600;
        cursor: pointer;
        outline: none;

        option {
          background: #FFFFFF;
          color: var(--gm-text-primary);
        }
      }
    }

    .reset-btn {
      width: 36px;
      height: 36px;
      border-radius: 8px;
      background: #F8FAFC;
      border: 1px solid var(--gm-border-subtle);
      color: var(--gm-text-secondary);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.15s ease;

      &:hover {
        background: #EFF6FF;
        color: #1D4ED8;
        border-color: #BFDBFE;
      }
    }

    @media (max-width: 1100px) {
      .brand-subtitle, .competition-badge {
        display: none;
      }
      .app-header {
        padding: 10px 16px;
      }
    }
  `]
})
export class HeaderComponent {
  session = inject(SessionService);

  navTo(view: 'feed' | 'analyze' | 'graph' | 'recommendation' | 'inspector') {
    this.session.setView(view);
  }

  onPresetChange(event: Event) {
    const value = (event.target as HTMLSelectElement).value as any;
    this.session.selectPreset(value);
  }
}
