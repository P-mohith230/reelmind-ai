import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from './shared/components/header.component';
import { FeedComponent } from './features/feed/feed.component';
import { PipelineInspectorComponent } from './features/pipeline-inspector/pipeline-inspector.component';
import { InterestGraphComponent } from './features/interest-graph/interest-graph.component';
import { RecommendationCardComponent } from './features/recommendation-card/recommendation-card.component';
import { SystemInspectorComponent } from './features/system-inspector/system-inspector.component';
import { SessionService } from './core/services/session.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    HeaderComponent,
    FeedComponent,
    PipelineInspectorComponent,
    InterestGraphComponent,
    RecommendationCardComponent,
    SystemInspectorComponent
  ],
  template: `
    <div class="app-layout">
      <app-header></app-header>

      <main class="main-viewport" id="main-content" tabindex="-1">
        <!-- Error Alert -->
        <div class="error-banner" *ngIf="session.error()" role="alert">
          <span class="material-symbols-outlined">warning</span>
          <span>{{ session.error() }}</span>
        </div>

        <!-- View Switcher -->
        <ng-container [ngSwitch]="session.activeView()">
          <app-feed *ngSwitchCase="'feed'"></app-feed>
          <app-pipeline-inspector *ngSwitchCase="'analyze'"></app-pipeline-inspector>
          <app-interest-graph *ngSwitchCase="'graph'"></app-interest-graph>
          <app-recommendation-card *ngSwitchCase="'recommendation'"></app-recommendation-card>
          <app-system-inspector *ngSwitchCase="'inspector'"></app-system-inspector>
        </ng-container>
      </main>
    </div>
  `,
  styles: [`
    .app-layout {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      background-color: var(--gm-bg-canvas);
    }

    .main-viewport {
      flex: 1;
      position: relative;
    }

    .error-banner {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      background: rgba(234, 67, 53, 0.15);
      border-bottom: 1px solid rgba(234, 67, 53, 0.3);
      color: #FF8A80;
      padding: 10px 16px;
      font-size: 0.82rem;
      font-weight: 600;

      span.material-symbols-outlined {
        font-size: 18px;
      }
    }
  `]
})
export class AppComponent {
  session = inject(SessionService);
}
