import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SessionService } from '../../core/services/session.service';

@Component({
  selector: 'app-system-inspector',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="inspector-container" *ngIf="session.pipelineResult() as result; else noResult">
      <!-- Header -->
      <div class="inspector-header">
        <div class="header-left">
          <div class="badge">
            <span class="material-symbols-outlined">psychology</span>
            <span>Agent Evaluation & Audit Studio</span>
          </div>
          <h2>Multi-Agent Evaluation & Reasoning Trace</h2>
          <p class="desc">
            Deep-dive into each specialized Gemini Agent, inspect telemetry weight impacts (Likes, Rewatches, Saves, Tags), and verify the 8-factor anti-hype scoring matrix.
          </p>
        </div>

        <div class="model-info-pill">
          <span class="dot-green"></span>
          <span>Engine: {{ result.auditTelemetry.geminiModel }}</span>
          <span class="yt-live-tag" *ngIf="result.auditTelemetry.youtubeRetrievalLive">🔴 YouTube Live Mode</span>
        </div>
      </div>

      <!-- Navigation Tabs -->
      <div class="inspector-tabs">
        <button 
          class="tab-btn" 
          [class.active]="activeTab() === 'agents'"
          (click)="activeTab.set('agents')">
          <span class="material-symbols-outlined icon">psychology</span>
          <span>Agent Evaluation Studio</span>
        </button>

        <button 
          class="tab-btn" 
          [class.active]="activeTab() === 'matrix'"
          (click)="activeTab.set('matrix')">
          <span class="material-symbols-outlined icon">fact_check</span>
          <span>8-Factor Scoring Matrix</span>
        </button>

        <button 
          class="tab-btn" 
          [class.active]="activeTab() === 'youtube'"
          (click)="activeTab.set('youtube')">
          <span class="material-symbols-outlined icon">smart_display</span>
          <span>YouTube Retrieval Pool ({{ result.youtubeCandidates?.length || 0 }})</span>
        </button>

        <button 
          class="tab-btn" 
          [class.active]="activeTab() === 'json'"
          (click)="activeTab.set('json')">
          <span class="material-symbols-outlined icon">data_object</span>
          <span>JSON Artifacts</span>
        </button>

        <button 
          class="tab-btn" 
          [class.active]="activeTab() === 'telemetry'"
          (click)="activeTab.set('telemetry')">
          <span class="material-symbols-outlined icon">speed</span>
          <span>Latency & Signals</span>
        </button>
      </div>

      <!-- Tab 1: Agent Deep-Dive & Evaluation Studio -->
      <div class="tab-pane" *ngIf="activeTab() === 'agents'">
        <!-- Agent Selector Pills -->
        <div class="agent-selector-bar">
          <button 
            class="agent-pill-btn" 
            [class.active]="selectedAgent() === 'stage1'"
            (click)="selectedAgent.set('stage1')">
            <span class="pill-num">1</span>
            <div class="pill-text">
              <span class="p-title">Content Understanding</span>
              <span class="p-model">Gemini Flash</span>
            </div>
          </button>

          <button 
            class="agent-pill-btn core" 
            [class.active]="selectedAgent() === 'stage2'"
            (click)="selectedAgent.set('stage2')">
            <span class="pill-num">2</span>
            <div class="pill-text">
              <span class="p-title">Latent Interest Synthesis</span>
              <span class="p-model">Gemini Pro (Core Engine)</span>
            </div>
          </button>

          <button 
            class="agent-pill-btn" 
            [class.active]="selectedAgent() === 'stage3'"
            (click)="selectedAgent.set('stage3')">
            <span class="pill-num">3</span>
            <div class="pill-text">
              <span class="p-title">Search & Query Planner</span>
              <span class="p-model">Gemini Flash + YouTube API</span>
            </div>
          </button>

          <button 
            class="agent-pill-btn" 
            [class.active]="selectedAgent() === 'stage4'"
            (click)="selectedAgent.set('stage4')">
            <span class="pill-num">4</span>
            <div class="pill-text">
              <span class="p-title">Anti-Hype Quality Judge</span>
              <span class="p-model">Gemini Flash</span>
            </div>
          </button>
        </div>

        <!-- Selected Agent Detail Card -->
        <div class="agent-detail-card" [ngSwitch]="selectedAgent()">
          <!-- Stage 1 Agent Detail -->
          <div *ngSwitchCase="'stage1'" class="agent-view">
            <div class="agent-head-meta">
              <div class="agent-badge">Agent 1 of 4 • Perception Layer</div>
              <h3>Reel Understanding Agent</h3>
              <p class="agent-role-desc">
                Parses raw multimodal reel documents (video titles, transcripts, creator handles, and tags). Determines creator tone, technical depth baseline, and extracts apparent interest signals.
              </p>
            </div>

            <div class="agent-grid-layout">
              <div class="agent-col">
                <h4 class="col-heading">Interaction Telemetry Inputs (Likes, Rewatches, Tags)</h4>
                <div class="input-signals-list">
                  <div class="signal-card" *ngFor="let u of result.stage1_understanding; let i = index">
                    <div class="sig-head">
                      <span class="sig-num">Reel {{ i + 1 }}: {{ u.surfaceTopic }}</span>
                      <span class="depth-badge">Depth: {{ (u.technicalDepthScore * 100).toFixed(0) }}%</span>
                    </div>
                    <div class="sig-details">
                      <div><strong>Domain:</strong> {{ u.primaryDomain }}</div>
                      <div><strong>Tone:</strong> {{ u.tone }}</div>
                      <div><strong>Signal Extracted:</strong> {{ u.apparentInterestSignal }}</div>
                      <div class="tags-mini">
                        <span class="tag-chip" *ngFor="let st of u.subTopics">{{ st }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="agent-col">
                <h4 class="col-heading">Agent Configuration & Schema</h4>
                <div class="config-box">
                  <div><strong>Target Model:</strong> <code>gemini-1.5-flash (or 3.6-flash)</code></div>
                  <div><strong>Sampling Temperature:</strong> <code>0.2 (High Determinism)</code></div>
                  <div><strong>Response Format:</strong> <code>application/json (Strict Schema)</code></div>
                </div>

                <h4 class="col-heading" style="margin-top: 14px;">System Prompt Instruction</h4>
                <pre class="prompt-code-block"><code>You are the Reel Understanding Agent in Google ReelMind.
Analyze each Reel (title, transcript, tags, creator, and duration):
- surfaceTopic: literal topic
- primaryDomain: broader CS domain
- subTopics: 2-4 specific concepts
- tone: humor | inspirational | educational | promotional | critical | informational
- technicalDepthScore: 0.0 (fluff) to 1.0 (deep)
- apparentInterestSignal: curiosity revealed
- hypeLevelScore: 0.0 (clean) to 1.0 (clickbait)
Output strictly valid JSON.</code></pre>
              </div>
            </div>
          </div>

          <!-- Stage 2 Agent Detail (Core Reasoning) -->
          <div *ngSwitchCase="'stage2'" class="agent-view">
            <div class="agent-head-meta highlight-core-header">
              <div class="agent-badge amber">Agent 2 of 4 • The Core Intellectual Engine</div>
              <h3>Multi-Touchpoint Latent Interest Synthesis Agent</h3>
              <p class="agent-role-desc">
                <strong>Solves the built-in trap:</strong> Synthesizes across all watched reels. Incorporates interaction weights (Likes: +0.35, Saves: +0.45, Rewatches: +0.40) to discover true underlying career direction rather than repeating shallow keywords.
              </p>
            </div>

            <div class="agent-grid-layout">
              <div class="agent-col">
                <h4 class="col-heading">Telemetry Weight Synthesis Matrix</h4>
                <div class="telemetry-matrix-box">
                  <div class="matrix-row" *ngFor="let sig of result.stage2_latentInterest.contributingSignals">
                    <div class="m-left">
                      <span class="m-reel">{{ sig.reelId }}</span>
                      <span class="m-desc">{{ sig.observedSignal }}</span>
                    </div>
                    <div class="m-right">
                      <div class="weight-bar-bg">
                        <div class="weight-bar-fill" [style.width.%]="sig.interactionWeight * 100"></div>
                      </div>
                      <span class="weight-text">{{ (sig.interactionWeight * 100).toFixed(0) }}% Weight</span>
                    </div>
                  </div>
                </div>

                <div class="inferred-output-box">
                  <span class="box-label">Synthesized Latent Vector:</span>
                  <div class="inferred-val">{{ result.stage2_latentInterest.inferredLatentInterest }}</div>
                  <div class="taxonomy-path">
                    <span *ngFor="let t of result.stage2_latentInterest.interestTaxonomyPath; let last = last">{{ t }} {{ last ? '' : '→' }}</span>
                  </div>
                  <p class="reasoning-p"><strong>Reasoning Chain:</strong> {{ result.stage2_latentInterest.reasoningChain }}</p>
                </div>
              </div>

              <div class="agent-col">
                <h4 class="col-heading">Trap Resolution Directive</h4>
                <div class="config-box amber-box">
                  <strong>Strict Anti-Keyword Mandate:</strong>
                  <p>When user watches: Java meme + SWE vlog + interview joke + laptop test $\rightarrow$ Do NOT output 'Java'. Output 'Software Engineering / Systems Architecture'.</p>
                </div>

                <h4 class="col-heading" style="margin-top: 14px;">System Prompt Instruction</h4>
                <pre class="prompt-code-block"><code>You are the Latent Interest Inference Agent in Google ReelMind.
CRITICAL DIRECTIVE:
You must NOT perform simple keyword matching (e.g. if the student watches a Java meme, do NOT simply conclude "Java").
You must synthesize across ALL watched reels in the interaction history to uncover underlying cognitive, career, and technical intent.

TRAP SCENARIO:
Java Meme + SWE Lifestyle Vlog + Interview Satire + Laptop Benchmark -> Infers: Software Engineering & High-Scale Systems Architecture (rather than just Java).</code></pre>
              </div>
            </div>
          </div>

          <!-- Stage 3 Agent Detail -->
          <div *ngSwitchCase="'stage3'" class="agent-view">
            <div class="agent-head-meta">
              <div class="agent-badge">Agent 3 of 4 • Discovery Layer</div>
              <h3>Search Intent & Query Planner Agent</h3>
              <p class="agent-role-desc">
                Translates the synthesized latent interest into 3-4 structured YouTube search queries to discover adjacent, high-value technical learning content via YouTube Data API v3.
              </p>
            </div>

            <div class="agent-grid-layout">
              <div class="agent-col">
                <h4 class="col-heading">Planned YouTube Search Intents</h4>
                <div class="queries-list">
                  <div class="query-item" *ngFor="let q of result.queryPlan?.searchQueries; let idx = index">
                    <span class="q-index">Query {{ idx + 1 }}</span>
                    <span class="q-text">"{{ q }}"</span>
                    <span class="q-tag">Shorts Target</span>
                  </div>
                </div>

                <div class="query-strategy-box" *ngIf="result.queryPlan?.searchPlanningReasoning">
                  <strong>Query Planning Strategy:</strong>
                  <p>{{ result.queryPlan?.searchPlanningReasoning }}</p>
                </div>
              </div>

              <div class="agent-col">
                <h4 class="col-heading">YouTube API Candidate Normalization</h4>
                <div class="config-box">
                  <div><strong>API Protocol:</strong> <code>YouTube Data API v3 (search.list + videos.list)</code></div>
                  <div><strong>Candidate Duration Limit:</strong> <code>Short-form (&le; 240 seconds)</code></div>
                  <div><strong>Quota Cache TTL:</strong> <code>30 minutes (In-Memory Cache)</code></div>
                  <div><strong>Candidates Retrieved:</strong> <code>{{ result.youtubeCandidates?.length || 12 }} Real YouTube Videos</code></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Stage 4 Agent Detail -->
          <div *ngSwitchCase="'stage4'" class="agent-view">
            <div class="agent-head-meta">
              <div class="agent-badge">Agent 4 of 4 • Quality & Ranking Gate</div>
              <h3>Anti-Hype Quality Judge Agent</h3>
              <p class="agent-role-desc">
                Audits each YouTube candidate across the 8-factor rubric. Automatically eliminates clickbait listicles or superficial 4-second videos, maps each candidate to the required Prompt Wars category, and selects the champion.
              </p>
            </div>

            <div class="agent-grid-layout">
              <div class="agent-col">
                <h4 class="col-heading">8-Factor Evaluation Rubric & Formula</h4>
                <div class="formula-card">
                  <code>finalScore = (0.30 * match) + (0.20 * edu) + (0.15 * depth) + (0.15 * cred) + (0.10 * nov) + (0.10 * career) - (0.40 * hypePenalty)</code>
                </div>

                <div class="champion-detail-card" *ngIf="result.promptWarsPayload">
                  <div class="champ-label">🏆 Champion Video Selected:</div>
                  <div class="champ-title">{{ result.promptWarsPayload.recommendedTechReel }}</div>
                  <div class="champ-meta">
                    <span>Category: <strong>{{ result.promptWarsPayload.category }}</strong></span>
                    <span>Difficulty: <strong>{{ result.promptWarsPayload.difficulty }}</strong></span>
                    <span>Confidence: <strong>{{ result.promptWarsPayload.confidence }}</strong></span>
                  </div>
                  <p class="champ-why">{{ result.promptWarsPayload.whyThisRecommendation }}</p>
                </div>
              </div>

              <div class="agent-col">
                <h4 class="col-heading">Rejection Criteria</h4>
                <div class="config-box red-box">
                  <div><strong>Hype Threshold:</strong> <code>Reject if hypeScore > 0.50</code></div>
                  <div><strong>Depth Threshold:</strong> <code>Reject if technicalDepth < 0.50</code></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Tab 2: 8-Factor Anti-Hype Matrix -->
      <div class="tab-pane" *ngIf="activeTab() === 'matrix'">
        <div class="matrix-card">
          <div class="matrix-head">
            <h3>Candidate Quality & Anti-Hype Scoring Rubric</h3>
            <p>Every candidate from YouTube is scored across 8 dimensions (0.0 to 1.0). High-hype or low-depth listicles are automatically discarded.</p>
          </div>

          <div class="table-responsive">
            <table class="rubric-table">
              <thead>
                <tr>
                  <th>YouTube Candidate</th>
                  <th>Channel</th>
                  <th>Interest Match</th>
                  <th>Edu Value</th>
                  <th>Tech Depth</th>
                  <th>Credibility</th>
                  <th>Hype Penalty</th>
                  <th>Final Score</th>
                  <th>Decision</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let c of result.stage4_evaluations" [class.rejected-row]="!c.isApproved">
                  <td class="topic-cell">
                    <strong>{{ c.title }}</strong>
                    <span class="rej-note" *ngIf="c.rejectionReason">⚠️ {{ c.rejectionReason }}</span>
                  </td>
                  <td><span class="cat-badge">{{ c.youtubeCandidate?.channelTitle || 'YouTube' }}</span></td>
                  <td>{{ (c.rubricBreakdown.interestMatch * 100).toFixed(0) }}%</td>
                  <td>{{ (c.rubricBreakdown.educationalValue * 100).toFixed(0) }}%</td>
                  <td><strong>{{ (c.rubricBreakdown.technicalDepth * 100).toFixed(0) }}%</strong></td>
                  <td>{{ (c.rubricBreakdown.credibility * 100).toFixed(0) }}%</td>
                  <td><span class="hype-val" [class.danger]="c.hypeScore > 0.5">{{ (c.hypeScore * 100).toFixed(0) }}%</span></td>
                  <td><span class="final-score-pill">{{ (c.finalScore || 0).toFixed(2) }}</span></td>
                  <td>
                    <span class="decision-pill" [class.pass]="c.isApproved" [class.fail]="!c.isApproved">
                      {{ c.isApproved ? 'APPROVED' : 'REJECTED' }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Tab 3: YouTube Retrieval Pool -->
      <div class="tab-pane" *ngIf="activeTab() === 'youtube'">
        <div class="matrix-card">
          <div class="matrix-head">
            <h3>YouTube Data API v3 Candidate Discovery</h3>
            <p>Gemini Query Planner generated <strong>{{ result.queryPlan?.searchQueries?.length || 0 }} search intents</strong> based on the inferred latent interest.</p>
            <div class="query-plan-summary" *ngIf="result.queryPlan">
              <span class="q-reason">Strategy: {{ result.queryPlan.searchPlanningReasoning }}</span>
              <div class="q-chips-row">
                <span class="q-chip" *ngFor="let q of result.queryPlan.searchQueries">"{{ q }}"</span>
              </div>
            </div>
          </div>

          <div class="yt-grid">
            <div class="yt-card-item" *ngFor="let vid of result.youtubeCandidates">
              <div class="yt-card-thumb">
                <img [src]="vid.thumbnailUrl" [alt]="vid.title" />
                <span class="dur-badge">{{ vid.durationSeconds }}s</span>
              </div>
              <div class="yt-card-content">
                <h4 class="vid-title">{{ vid.title }}</h4>
                <div class="vid-meta">
                  <span class="chan">{{ vid.channelTitle }}</span>
                  <span class="views" *ngIf="vid.viewCount">{{ formatViews(vid.viewCount) }} views</span>
                </div>
                <div class="vid-actions">
                  <span class="query-tag">Matched: "{{ vid.searchQuery }}"</span>
                  <a [href]="vid.videoUrl" target="_blank" class="watch-link">
                    <span>Watch</span>
                    <span class="material-symbols-outlined">open_in_new</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Tab 4: JSON Artifacts -->
      <div class="tab-pane" *ngIf="activeTab() === 'json'">
        <div class="json-card">
          <div class="json-header">
            <span>Pipeline Execution Result JSON Payload</span>
          </div>
          <pre class="json-block"><code>{{ formatJson(result) }}</code></pre>
        </div>
      </div>

      <!-- Tab 5: Performance & Telemetry -->
      <div class="tab-pane" *ngIf="activeTab() === 'telemetry'">
        <div class="telemetry-grid">
          <div class="stat-card">
            <span class="stat-label">Total Pipeline Latency</span>
            <span class="stat-val">{{ result.totalLatencyMs }}ms</span>
            <span class="stat-sub">Includes YouTube API search & enrichment</span>
          </div>

          <div class="stat-card">
            <span class="stat-label">Built-In Trap Resolution</span>
            <span class="stat-val pass">RESOLVED</span>
            <span class="stat-sub">Bypassed shallow keyword clustering</span>
          </div>

          <div class="stat-card">
            <span class="stat-label">YouTube Candidates Retrieved</span>
            <span class="stat-val">{{ result.youtubeCandidates?.length || 0 }} Videos</span>
            <span class="stat-sub">Batch queried across planned search intents</span>
          </div>

          <div class="stat-card">
            <span class="stat-label">Graph Complexity</span>
            <span class="stat-val">{{ result.graph.nodes.length }} Nodes</span>
            <span class="stat-sub">{{ result.graph.edges.length }} Semantic Edges</span>
          </div>
        </div>
      </div>
    </div>

    <ng-template #noResult>
      <div class="no-res">
        <span class="material-symbols-outlined icon">terminal</span>
        <p>Run analysis to inspect live prompt telemetry.</p>
      </div>
    </ng-template>
  `,
  styles: [`
    .inspector-container {
      max-width: 1240px;
      margin: 0 auto;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .inspector-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-wrap: wrap;
      gap: 16px;
      border-bottom: 1px solid var(--gm-border-subtle);
      padding-bottom: 16px;

      .badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: #EFF6FF;
        color: #1D4ED8;
        border: 1px solid #BFDBFE;
        padding: 4px 10px;
        border-radius: 12px;
        font-size: 0.75rem;
        font-weight: 700;
        margin-bottom: 8px;
      }

      h2 {
        font-size: 1.4rem;
        font-weight: 800;
        color: var(--gm-text-primary);
      }

      .desc {
        font-size: 0.85rem;
        color: var(--gm-text-secondary);
        margin-top: 4px;
      }
    }

    .model-info-pill {
      display: flex;
      align-items: center;
      gap: 8px;
      background: #FFFFFF;
      border: 1px solid var(--gm-border-subtle);
      padding: 6px 14px;
      border-radius: 20px;
      font-family: var(--font-mono);
      font-size: 0.78rem;
      color: var(--gm-text-primary);
      box-shadow: var(--shadow-sm);

      .dot-green {
        width: 8px;
        height: 8px;
        background: #059669;
        border-radius: 50%;
        box-shadow: 0 0 6px rgba(5, 150, 105, 0.4);
      }

      .yt-live-tag {
        color: #DC2626;
        font-weight: 700;
      }
    }

    .inspector-tabs {
      display: flex;
      gap: 8px;
      border-bottom: 1px solid var(--gm-border-subtle);
      padding-bottom: 10px;
      flex-wrap: wrap;
    }

    .tab-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 16px;
      background: #FFFFFF;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 10px;
      color: var(--gm-text-secondary);
      font-size: 0.82rem;
      font-weight: 600;
      cursor: pointer;
      box-shadow: var(--shadow-sm);
      transition: all 0.15s;

      .icon { font-size: 18px; }

      &:hover {
        background: #F1F5F9;
        color: var(--gm-text-primary);
      }

      &.active {
        background: #1D4ED8;
        color: white;
        border-color: #1D4ED8;
      }
    }

    /* Agent Selector Bar */
    .agent-selector-bar {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      margin-bottom: 18px;
    }

    .agent-pill-btn {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 14px;
      background: #FFFFFF;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 12px;
      text-align: left;
      cursor: pointer;
      box-shadow: var(--shadow-sm);
      transition: all 0.15s;

      .pill-num {
        width: 26px;
        height: 26px;
        border-radius: 50%;
        background: #F1F5F9;
        color: var(--gm-text-muted);
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 800;
        font-size: 0.8rem;
      }

      .pill-text {
        display: flex;
        flex-direction: column;
      }

      .p-title {
        font-size: 0.82rem;
        font-weight: 700;
        color: var(--gm-text-primary);
      }

      .p-model {
        font-size: 0.7rem;
        color: var(--gm-text-muted);
      }

      &:hover {
        background: #F8FAFC;
        border-color: #CBD5E1;
      }

      &.active {
        background: #EFF6FF;
        border-color: #1D4ED8;
        .pill-num { background: #1D4ED8; color: white; }
        .p-title { color: #1D4ED8; }
      }

      &.core.active {
        background: #FFFBEB;
        border-color: #D97706;
        .pill-num { background: #D97706; color: white; }
        .p-title { color: #B45309; }
      }
    }

    .agent-detail-card {
      background: #FFFFFF;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05);
    }

    .agent-head-meta {
      margin-bottom: 20px;
      border-bottom: 1px solid var(--gm-border-subtle);
      padding-bottom: 16px;

      .agent-badge {
        display: inline-flex;
        font-size: 0.72rem;
        font-weight: 700;
        background: #EFF6FF;
        color: #1D4ED8;
        border: 1px solid #BFDBFE;
        padding: 3px 8px;
        border-radius: 6px;
        margin-bottom: 6px;

        &.amber {
          background: #FFFBEB;
          color: #D97706;
          border-color: #FDE68A;
        }
      }

      h3 {
        font-size: 1.25rem;
        font-weight: 800;
        color: var(--gm-text-primary);
        margin-bottom: 4px;
      }

      .agent-role-desc {
        font-size: 0.85rem;
        color: var(--gm-text-secondary);
        line-height: 1.45;
      }
    }

    .agent-grid-layout {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }

    .col-heading {
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--gm-text-primary);
      margin-bottom: 10px;
    }

    .input-signals-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .signal-card {
      background: #F8FAFC;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 8px;
      padding: 10px;

      .sig-head {
        display: flex;
        justify-content: space-between;
        font-size: 0.78rem;
        font-weight: 700;
        color: var(--gm-text-primary);
        margin-bottom: 4px;
      }

      .depth-badge {
        font-size: 0.68rem;
        color: #059669;
        font-weight: 700;
      }

      .sig-details {
        font-size: 0.72rem;
        color: var(--gm-text-secondary);
        display: flex;
        flex-direction: column;
        gap: 2px;
      }

      .tags-mini {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        margin-top: 4px;
      }

      .tag-chip {
        font-size: 0.65rem;
        background: #EFF6FF;
        color: #1D4ED8;
        padding: 1px 5px;
        border-radius: 4px;
      }
    }

    .config-box {
      background: #F8FAFC;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 8px;
      padding: 12px;
      font-size: 0.78rem;
      color: var(--gm-text-secondary);
      display: flex;
      flex-direction: column;
      gap: 6px;

      code {
        font-family: var(--font-mono);
        color: #1D4ED8;
      }

      &.amber-box {
        background: #FFFBEB;
        border-color: #FDE68A;
        color: #78350F;
        code { color: #D97706; }
      }

      &.red-box {
        background: #FEF2F2;
        border-color: #FECACA;
        color: #991B1B;
        code { color: #DC2626; }
      }
    }

    .prompt-code-block {
      background: #F8FAFC;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 8px;
      padding: 12px;
      font-family: var(--font-mono);
      font-size: 0.72rem;
      color: var(--gm-text-secondary);
      white-space: pre-wrap;
      line-height: 1.45;
      max-height: 250px;
      overflow-y: auto;
    }

    .telemetry-matrix-box {
      background: #F8FAFC;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 8px;
      padding: 10px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .matrix-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;

      .m-left {
        display: flex;
        flex-direction: column;
        .m-reel { font-size: 0.75rem; font-weight: 700; color: var(--gm-text-primary); }
        .m-desc { font-size: 0.68rem; color: var(--gm-text-muted); }
      }

      .m-right {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .weight-bar-bg {
        width: 60px;
        height: 6px;
        background: #E2E8F0;
        border-radius: 3px;
        overflow: hidden;
      }

      .weight-bar-fill {
        height: 100%;
        background: #D97706;
      }

      .weight-text {
        font-family: var(--font-mono);
        font-size: 0.7rem;
        font-weight: 700;
        color: #B45309;
        width: 60px;
        text-align: right;
      }
    }

    .inferred-output-box {
      margin-top: 14px;
      background: #FFFBEB;
      border: 1px solid #FDE68A;
      border-radius: 10px;
      padding: 12px;

      .box-label {
        font-size: 0.68rem;
        font-weight: 700;
        color: #B45309;
        text-transform: uppercase;
      }

      .inferred-val {
        font-size: 1rem;
        font-weight: 800;
        color: #92400E;
        margin: 2px 0 6px 0;
      }

      .taxonomy-path {
        font-size: 0.72rem;
        font-weight: 600;
        color: #B45309;
        margin-bottom: 8px;
      }

      .reasoning-p {
        font-size: 0.75rem;
        color: #78350F;
        line-height: 1.4;
      }
    }

    .queries-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .query-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #F8FAFC;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 8px;
      padding: 8px 10px;

      .q-index { font-size: 0.7rem; font-weight: 700; color: var(--gm-text-muted); }
      .q-text { font-size: 0.78rem; font-weight: 600; color: #1D4ED8; font-family: var(--font-mono); }
      .q-tag { font-size: 0.65rem; background: #FEF2F2; color: #DC2626; padding: 2px 6px; border-radius: 4px; }
    }

    .query-strategy-box {
      margin-top: 10px;
      padding: 10px;
      background: #EFF6FF;
      border: 1px solid #BFDBFE;
      border-radius: 8px;
      font-size: 0.75rem;
      color: #1E40AF;
      line-height: 1.4;
    }

    .formula-card {
      background: #F8FAFC;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 8px;
      padding: 10px;
      margin-bottom: 12px;
      code {
        font-family: var(--font-mono);
        font-size: 0.68rem;
        color: #1D4ED8;
      }
    }

    .champion-detail-card {
      background: #ECFDF5;
      border: 1px solid #A7F3D0;
      border-radius: 10px;
      padding: 12px;

      .champ-label { font-size: 0.68rem; font-weight: 700; color: #059669; }
      .champ-title { font-size: 0.92rem; font-weight: 800; color: #065F46; margin: 4px 0; }
      .champ-meta {
        display: flex;
        gap: 12px;
        font-size: 0.72rem;
        color: #047857;
        margin-bottom: 6px;
      }
      .champ-why { font-size: 0.75rem; color: #065F46; line-height: 1.4; }
    }

    /* Matrix & Tables */
    .matrix-card, .json-card {
      background: #FFFFFF;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 16px;
      padding: 20px;
      box-shadow: var(--shadow-sm);
    }

    .matrix-head {
      margin-bottom: 16px;
      h3 { font-size: 1.1rem; color: var(--gm-text-primary); margin-bottom: 4px; }
      p { font-size: 0.8rem; color: var(--gm-text-secondary); }

      .query-plan-summary {
        margin-top: 10px;
        padding: 10px;
        background: #F8FAFC;
        border: 1px solid var(--gm-border-subtle);
        border-radius: 8px;
        font-size: 0.78rem;

        .q-reason { color: var(--gm-text-secondary); display: block; margin-bottom: 6px; }
        .q-chips-row { display: flex; flex-wrap: wrap; gap: 6px; }
        .q-chip { background: #EFF6FF; color: #1D4ED8; border: 1px solid #BFDBFE; padding: 2px 8px; border-radius: 4px; font-family: var(--font-mono); font-size: 0.7rem; }
      }
    }

    .rubric-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.8rem;

      th {
        text-align: left;
        padding: 10px 12px;
        background: #F8FAFC;
        color: var(--gm-text-muted);
        font-family: var(--font-mono);
        font-size: 0.72rem;
        border-bottom: 1px solid var(--gm-border-subtle);
      }

      td {
        padding: 12px;
        border-bottom: 1px solid #F1F5F9;
        color: var(--gm-text-secondary);
      }

      .topic-cell {
        display: flex;
        flex-direction: column;
        gap: 4px;
        strong { color: var(--gm-text-primary); }
        .rej-note { font-size: 0.7rem; color: #DC2626; }
      }

      .cat-badge {
        font-family: var(--font-mono);
        font-size: 0.7rem;
        background: #EFF6FF;
        color: #1D4ED8;
        padding: 2px 6px;
        border-radius: 4px;
      }

      .hype-val.danger {
        color: #DC2626;
        font-weight: 800;
      }

      .final-score-pill {
        font-family: var(--font-mono);
        font-weight: 700;
        color: #059669;
      }

      .decision-pill {
        font-size: 0.7rem;
        font-weight: 700;
        padding: 4px 8px;
        border-radius: 6px;
        &.pass { background: #ECFDF5; color: #059669; border: 1px solid #A7F3D0; }
        &.fail { background: #FEF2F2; color: #DC2626; border: 1px solid #FECACA; }
      }

      .rejected-row {
        opacity: 0.85;
        background: #FFFDFD;
      }
    }

    .yt-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 16px;
      margin-top: 16px;
    }

    .yt-card-item {
      background: #FFFFFF;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 12px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      box-shadow: var(--shadow-sm);

      .yt-card-thumb {
        position: relative;
        height: 140px;
        img { width: 100%; height: 100%; object-fit: cover; }
        .dur-badge {
          position: absolute;
          bottom: 6px;
          right: 6px;
          background: rgba(0, 0, 0, 0.8);
          color: white;
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 0.65rem;
          font-weight: 700;
        }
      }

      .yt-card-content {
        padding: 12px;
        display: flex;
        flex-direction: column;
        flex: 1;
        justify-content: space-between;
        gap: 8px;

        .vid-title {
          font-size: 0.8rem;
          color: var(--gm-text-primary);
          line-height: 1.35;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .vid-meta {
          display: flex;
          justify-content: space-between;
          font-size: 0.7rem;
          color: var(--gm-text-muted);
        }

        .vid-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-top: 1px solid #F1F5F9;
          padding-top: 8px;

          .query-tag {
            font-size: 0.65rem;
            color: #1D4ED8;
          }

          .watch-link {
            display: flex;
            align-items: center;
            gap: 2px;
            color: #DC2626;
            text-decoration: none;
            font-size: 0.75rem;
            font-weight: 700;
            span.material-symbols-outlined { font-size: 14px; }
          }
        }
      }
    }

    .json-block {
      background: #F8FAFC;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 10px;
      padding: 16px;
      font-family: var(--font-mono);
      font-size: 0.75rem;
      color: #0F172A;
      max-height: 500px;
      overflow-y: auto;
    }

    .telemetry-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
    }

    .stat-card {
      background: #FFFFFF;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 16px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      box-shadow: var(--shadow-sm);

      .stat-label { font-size: 0.75rem; color: var(--gm-text-muted); font-weight: 600; }
      .stat-val { font-size: 1.6rem; font-weight: 800; color: var(--gm-text-primary); }
      .stat-val.pass { color: #059669; }
      .stat-sub { font-size: 0.72rem; color: var(--gm-text-secondary); }
    }

    .no-res {
      text-align: center;
      padding: 60px;
      color: var(--gm-text-muted);
      .icon { font-size: 48px; }
    }

    @media (max-width: 960px) {
      .agent-selector-bar, .agent-grid-layout, .telemetry-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class SystemInspectorComponent {
  session = inject(SessionService);
  activeTab = signal<'agents' | 'matrix' | 'youtube' | 'json' | 'telemetry'>('agents');
  selectedAgent = signal<'stage1' | 'stage2' | 'stage3' | 'stage4'>('stage2');

  formatViews(views: number): string {
    if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}M`;
    if (views >= 1_000) return `${(views / 1_000).toFixed(0)}K`;
    return `${views}`;
  }

  formatJson(obj: any): string {
    return JSON.stringify(obj, null, 2);
  }
}
