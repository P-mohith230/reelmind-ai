import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReelDocument } from '../../core/models/reel.model';
import { SessionService } from '../../core/services/session.service';

@Component({
  selector: 'app-reel-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="reel-card-container" *ngIf="reel" role="region" [attr.aria-label]="'Reel: ' + reel.title">
      <!-- Top Badges -->
      <div class="reel-header-overlay">
        <div class="creator-pill">
          <div class="avatar" [style.background]="getAvatarGradient()" [attr.aria-label]="'Creator avatar for ' + reel.creator">
            {{ reel.creator.charAt(1).toUpperCase() }}
          </div>
          <div class="creator-info">
            <span class="handle">{{ reel.creator }}</span>
            <span class="verified material-symbols-outlined" aria-label="Verified creator">verified</span>
          </div>
        </div>
        <div class="category-chip" [ngClass]="reel.category.toLowerCase()" role="status" [attr.aria-label]="'Category: ' + reel.category">
          {{ reel.category }}
        </div>
      </div>

      <!-- Main Video Simulation Stage -->
      <div class="video-simulation-stage">
        <div class="graphic-canvas" [ngSwitch]="getReelVisualType()">
          <!-- 1. Java GC Visualizer -->
          <div *ngSwitchCase="'java_gc'" class="sim-view gc-view">
            <div class="terminal-box">
              <div class="term-header">
                <span class="dot-red"></span>
                <span class="term-title">JVM Heap Monitor (HotSpot)</span>
              </div>
              <div class="mem-bar-wrapper">
                <div class="mem-label">Eden Space: <span class="warn">99.8% (OOM Danger)</span></div>
                <div class="mem-track"><div class="mem-fill oom-pulse"></div></div>
              </div>
              <div class="code-log">
                <code>[GC (Allocation Failure) 2048M->2047M, 1.842s]</code>
                <code class="alert-txt">⚠️ STOP-THE-WORLD GC PAUSE</code>
                <code>Checkout API latency: 1842ms (TIMEOUT)</code>
              </div>
            </div>
          </div>

          <!-- 2. SWE Day in Life Visualizer -->
          <div *ngSwitchCase="'swe_vlog'" class="sim-view swe-view">
            <div class="swe-card">
              <div class="swe-header">
                <span class="material-symbols-outlined icon">corporate_fare</span>
                <span>Google SWE • Cloud RPC Team</span>
              </div>
              <div class="timeline-step">
                <span class="time">10:00 AM</span>
                <span class="event">Code Review: Cache Invalidation in Go</span>
              </div>
              <div class="timeline-step active">
                <span class="time">02:30 PM</span>
                <span class="event">Investigating gRPC Microservice Tail Latency</span>
              </div>
              <div class="tech-tags">
                <span>#DistributedSystems</span>
                <span>#gRPC</span>
                <span>#Go</span>
              </div>
            </div>
          </div>

          <!-- 3. Remote Backend Lead Visualizer -->
          <div *ngSwitchCase="'remote_backend'" class="sim-view backend-view">
            <div class="swe-card dark">
              <div class="swe-header">
                <span class="material-symbols-outlined icon">hub</span>
                <span>Async Event Pipeline • Lead Architect</span>
              </div>
              <div class="code-log">
                <code>func HandleWebhook(ctx context.Context, msg KafkaMsg) &#123;</code>
                <code>  lock := redis.ObtainLock(msg.IdempotencyKey)</code>
                <code>  db.Exec("UPDATE accounts SET balance = balance + ?", amt)</code>
                <code>&#125;</code>
              </div>
              <div class="tech-tags">
                <span>#Kafka</span>
                <span>#RedisLocks</span>
                <span>#Idempotency</span>
              </div>
            </div>
          </div>

          <!-- 4. Startup CTO Visualizer -->
          <div *ngSwitchCase="'startup_cto'" class="sim-view cto-view">
            <div class="swe-card">
              <div class="swe-header">
                <span class="material-symbols-outlined icon">leaderboard</span>
                <span>ScaleFounder • Database Scaling</span>
              </div>
              <div class="timeline-step active">
                <span class="time">Incident #418</span>
                <span class="event">Postgres Connection Pool Exhaustion at 50k DAU</span>
              </div>
              <div class="code-log">
                <code>Max connections reached (100/100). Implemented PgBouncer.</code>
              </div>
            </div>
          </div>

          <!-- 5. LeetCode Satire Visualizer -->
          <div *ngSwitchCase="'leetcode'" class="sim-view leet-view">
            <div class="tree-container">
              <div class="tree-node root">Root (7)</div>
              <div class="tree-branches">
                <div class="tree-node left">Left (3)</div>
                <div class="tree-node right">Right (9)</div>
              </div>
              <div class="satire-quote">
                "Please invert binary tree in O(1) space, then center a CSS div."
              </div>
            </div>
          </div>

          <!-- 6. Git Merge Conflict Visualizer -->
          <div *ngSwitchCase="'merge_conflict'" class="sim-view git-view">
            <div class="terminal-box red">
              <div class="term-header">
                <span class="dot-red"></span>
                <span class="term-title">git rebase main (842 Conflicts)</span>
              </div>
              <div class="code-log">
                <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD (Your commit: fix auth)</code>
                <code class="alert-txt">=======</code>
                <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt; main (Monorepo architecture overhaul)</code>
              </div>
            </div>
          </div>

          <!-- 7. Laptop Benchmark Visualizer -->
          <div *ngSwitchCase="'laptop'" class="sim-view laptop-view">
            <div class="bench-comparison">
              <div class="bench-col">
                <span class="label">M3 Max (Apple Silicon)</span>
                <div class="bench-bar m3"><span class="val">18.4s</span></div>
              </div>
              <div class="bench-col">
                <span class="label">Linux x86 ThinkPad</span>
                <div class="bench-bar linux"><span class="val">31.2s</span></div>
              </div>
              <div class="bench-footer">500k LOC Rust + 12 Containers</div>
            </div>
          </div>

          <!-- 8. NVMe RAID Visualizer -->
          <div *ngSwitchCase="'nvme_raid'" class="sim-view nvme-view">
            <div class="bench-comparison">
              <div class="bench-col">
                <span class="label">PCIe Gen 5 NVMe (RAID 0)</span>
                <div class="bench-bar m3" style="width: 95%"><span class="val">14,200 MB/s</span></div>
              </div>
              <div class="bench-col">
                <span class="label">SATA SSD Baseline</span>
                <div class="bench-bar linux" style="width: 15%"><span class="val">540 MB/s</span></div>
              </div>
              <div class="bench-footer">Zero-Latency Database Index Scans</div>
            </div>
          </div>

          <!-- 9. AI Transformer Self-Attention Visualizer -->
          <div *ngSwitchCase="'transformer'" class="sim-view ai-view">
            <div class="transformer-box">
              <div class="formula-title">Scaled Dot-Product Attention</div>
              <div class="formula-eq">Attention(Q,K,V) = softmax(QKᵀ / √d_k) V</div>
              <div class="matrix-grid">
                <span class="cell q">Q [B,H,S,D]</span>
                <span class="op">×</span>
                <span class="cell k">Kᵀ [B,H,D,S]</span>
                <span class="op">=</span>
                <span class="cell a">Weights</span>
              </div>
            </div>
          </div>

          <!-- 10. LoRA Fine-Tuning Visualizer -->
          <div *ngSwitchCase="'lora'" class="sim-view ai-view">
            <div class="transformer-box">
              <div class="formula-title">Low-Rank Adaptation (LoRA)</div>
              <div class="formula-eq">W = W₀ + ΔW = W₀ + (B × A)</div>
              <div class="code-log">
                <code>Frozen Base: 70B Params | Trained: 8M (Rank r=8)</code>
                <code class="alert-txt" style="color: #059669">VRAM Saved: 75% (Runs on 24GB RTX 4090)</code>
              </div>
            </div>
          </div>

          <!-- 11. Vector RAG Visualizer -->
          <div *ngSwitchCase="'vector_rag'" class="sim-view ai-view">
            <div class="transformer-box">
              <div class="formula-title">Vector Database Indexing (HNSW)</div>
              <div class="code-log">
                <code>Vector Dim: 1536 (OpenAI text-embedding-3)</code>
                <code>Metric: Cosine Similarity cos(θ) = (A·B) / (||A|| ||B||)</code>
                <code>Query Latency: 3.8ms across 2,000,000 documents</code>
              </div>
            </div>
          </div>

          <!-- 12. Raft Consensus Visualizer -->
          <div *ngSwitchCase="'raft'" class="sim-view raft-view">
            <div class="raft-cluster">
              <div class="raft-node leader">
                <span class="badge">Leader</span>
                <span>Node 1</span>
              </div>
              <div class="raft-peers">
                <div class="raft-node follower">Node 2 (Follower)</div>
                <div class="raft-node follower">Node 3 (Follower)</div>
              </div>
              <div class="quorum-txt">Quorum Achieved (2/3 Votes)</div>
            </div>
          </div>

          <!-- 13. Kafka Streaming Visualizer -->
          <div *ngSwitchCase="'kafka'" class="sim-view backend-view">
            <div class="swe-card">
              <div class="swe-header">
                <span class="material-symbols-outlined icon">alt_route</span>
                <span>Kafka Partition Assignment</span>
              </div>
              <div class="timeline-step active">
                <span class="time">Strategy</span>
                <span class="event">Cooperative Sticky Assignor (Zero-Downtime)</span>
              </div>
              <div class="tech-tags">
                <span>Partition 0</span>
                <span>Partition 1</span>
                <span>Partition 2</span>
              </div>
            </div>
          </div>

          <!-- 14. Stack Buffer Overflow Visualizer -->
          <div *ngSwitchCase="'security'" class="sim-view sec-view">
            <div class="terminal-box red">
              <div class="term-header">
                <span class="dot-red"></span>
                <span class="term-title">GDB: Memory Corruption Analysis</span>
              </div>
              <div class="code-log">
                <code>ESP (Stack Pointer): 0x7fffffffe040</code>
                <code>EIP (Instruction Pointer): 0x41414141 (Overwritten!)</code>
                <code class="alert-txt">⚠️ Stack Canary Protection Triggered</code>
              </div>
            </div>
          </div>

          <!-- Default Visualizer -->
          <div *ngSwitchDefault class="sim-view default-view">
            <div class="default-icon">
              <span class="material-symbols-outlined">smart_display</span>
            </div>
            <div class="default-title">{{ reel.surfaceTopic }}</div>
          </div>
        </div>

        <!-- Simulated Audio Waveform Bar -->
        <div class="audio-wave">
          <span class="bar" style="animation-delay: 0.1s"></span>
          <span class="bar" style="animation-delay: 0.3s"></span>
          <span class="bar" style="animation-delay: 0.2s"></span>
          <span class="bar" style="animation-delay: 0.4s"></span>
          <span class="bar" style="animation-delay: 0.15s"></span>
        </div>
      </div>

      <!-- Right-Side Floating Actions -->
      <div class="floating-action-rail" role="toolbar" aria-label="Reel interaction controls">
        <button 
          class="action-btn like" 
          [class.active]="session.getInteraction(reel.id)?.didLike"
          [attr.aria-pressed]="!!session.getInteraction(reel.id)?.didLike"
          [attr.aria-label]="(session.getInteraction(reel.id)?.didLike ? 'Unlike' : 'Like') + ' reel: ' + reel.title"
          title="Toggle Like"
          (click)="onAction('LIKE')">
          <span class="material-symbols-outlined icon">
            {{ session.getInteraction(reel.id)?.didLike ? 'favorite' : 'favorite_border' }}
          </span>
          <span class="count">{{ session.getInteraction(reel.id)?.didLike ? 'Liked' : 'Like' }}</span>
        </button>

        <button 
          class="action-btn rewatch" 
          [class.active]="session.getInteraction(reel.id)?.didRewatch"
          [attr.aria-pressed]="!!session.getInteraction(reel.id)?.didRewatch"
          [attr.aria-label]="(session.getInteraction(reel.id)?.didRewatch ? 'Remove rewatch from' : 'Rewatch') + ' reel: ' + reel.title"
          title="Trigger Rewatch Signal"
          (click)="onAction('REWATCH')">
          <span class="material-symbols-outlined icon" [class.spinning]="session.getInteraction(reel.id)?.didRewatch">
            replay
          </span>
          <span class="count">{{ session.getInteraction(reel.id)?.didRewatch ? 'Rewatched' : 'Rewatch' }}</span>
        </button>

        <button 
          class="action-btn save" 
          [class.active]="session.getInteraction(reel.id)?.didSave"
          [attr.aria-pressed]="!!session.getInteraction(reel.id)?.didSave"
          [attr.aria-label]="(session.getInteraction(reel.id)?.didSave ? 'Unsave' : 'Save') + ' reel: ' + reel.title"
          title="Save to Library"
          (click)="onAction('SAVE')">
          <span class="material-symbols-outlined icon">
            {{ session.getInteraction(reel.id)?.didSave ? 'bookmark' : 'bookmark_border' }}
          </span>
          <span class="count">{{ session.getInteraction(reel.id)?.didSave ? 'Saved' : 'Save' }}</span>
        </button>

        <button 
          class="action-btn next" 
          title="Next Reel"
          aria-label="Advance to next reel"
          (click)="session.nextReel()">
          <span class="material-symbols-outlined icon">arrow_downward</span>
          <span class="count">Next</span>
        </button>
      </div>

      <!-- Bottom Info Overlay -->
      <div class="reel-footer-overlay">
        <h3 class="reel-title">{{ reel.title }}</h3>
        <p class="reel-transcript">"{{ reel.transcript }}"</p>
        <div class="tags-container">
          <span class="tag" *ngFor="let tag of reel.tags" (click)="onTagClick(tag)">{{ tag }}</span>
        </div>

        <div class="telemetry-bar">
          <div class="meta-item">
            <span class="material-symbols-outlined">timer</span>
            <span>{{ reel.durationSeconds }}s</span>
          </div>
          <div class="meta-item depth" [class.high]="reel.technicalDepthBaseline > 0.6">
            <span class="material-symbols-outlined">code</span>
            <span>Tech Depth: {{ (reel.technicalDepthBaseline * 100).toFixed(0) }}%</span>
          </div>
          <div class="meta-item hype" *ngIf="reel.hypeBaselineScore > 0.3">
            <span class="material-symbols-outlined">warning</span>
            <span>Hype: {{ (reel.hypeBaselineScore * 100).toFixed(0) }}%</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .reel-card-container {
      position: relative;
      width: 100%;
      max-width: 380px;
      height: 650px;
      background: #FFFFFF;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
      border: 1px solid var(--gm-border-subtle);
      display: flex;
      flex-direction: column;
      margin: 0 auto;
    }

    .reel-header-overlay {
      position: absolute;
      top: 14px;
      left: 14px;
      right: 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      z-index: 10;
    }

    .creator-pill {
      display: flex;
      align-items: center;
      gap: 8px;
      background: rgba(255, 255, 255, 0.92);
      backdrop-filter: blur(8px);
      padding: 4px 10px;
      border-radius: 20px;
      border: 1px solid var(--gm-border-subtle);
      box-shadow: var(--shadow-sm);

      .avatar {
        width: 22px;
        height: 22px;
        border-radius: 50%;
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.7rem;
        font-weight: 700;
      }

      .creator-info {
        display: flex;
        align-items: center;
        gap: 3px;
        .handle { font-size: 0.75rem; font-weight: 600; color: var(--gm-text-primary); }
        .verified { font-size: 14px; color: #1D4ED8; }
      }
    }

    .category-chip {
      font-size: 0.65rem;
      font-weight: 700;
      text-transform: uppercase;
      padding: 4px 8px;
      border-radius: 12px;
      background: #F1F5F9;
      color: #475569;
      border: 1px solid var(--gm-border-subtle);
      box-shadow: var(--shadow-sm);

      &.comedy { background: #FEF2F2; color: #DC2626; border-color: #FECACA; }
      &.vlog { background: #EFF6FF; color: #1D4ED8; border-color: #BFDBFE; }
      &.interview { background: #FAF5FF; color: #7C3AED; border-color: #E9D5FF; }
      &.hardware { background: #F8FAFC; color: #334155; border-color: #CBD5E1; }
      &.tutorial { background: #ECFDF5; color: #059669; border-color: #A7F3D0; }
    }

    .video-simulation-stage {
      position: relative;
      flex: 1;
      background: linear-gradient(180deg, #F8FAFC 0%, #EDF2F7 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      overflow: hidden;
    }

    .graphic-canvas {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .sim-view {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .terminal-box {
      background: #0F172A;
      color: #F8FAFC;
      border-radius: 12px;
      padding: 14px;
      width: 100%;
      box-shadow: 0 8px 24px rgba(15, 23, 42, 0.2);
      font-family: var(--font-mono);
      font-size: 0.72rem;

      .term-header {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-bottom: 10px;
        padding-bottom: 6px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        .dot-red { width: 8px; height: 8px; background: #DC2626; border-radius: 50%; }
        .term-title { font-weight: 700; color: #94A3B8; font-size: 0.68rem; }
      }

      .mem-bar-wrapper {
        margin-bottom: 10px;
        .mem-label { font-size: 0.65rem; color: #94A3B8; margin-bottom: 4px; .warn { color: #DC2626; font-weight: 700; } }
        .mem-track { height: 8px; background: #334155; border-radius: 4px; overflow: hidden; }
        .mem-fill { height: 100%; background: #DC2626; width: 99%; }
      }

      .code-log {
        display: flex;
        flex-direction: column;
        gap: 4px;
        line-height: 1.4;
        code { color: #38BDF8; }
        .alert-txt { color: #F87171; font-weight: 700; }
      }
    }

    .swe-card {
      background: #FFFFFF;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 14px;
      padding: 16px;
      width: 100%;
      box-shadow: 0 4px 16px rgba(15, 23, 42, 0.06);

      &.dark {
        background: #0F172A;
        color: #F8FAFC;
        border-color: #334155;
        .swe-header { color: #38BDF8; border-color: rgba(255,255,255,0.1); }
      }

      .swe-header {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 0.8rem;
        font-weight: 700;
        color: #1D4ED8;
        border-bottom: 1px solid var(--gm-border-subtle);
        padding-bottom: 8px;
        margin-bottom: 12px;
      }

      .timeline-step {
        display: flex;
        gap: 8px;
        font-size: 0.72rem;
        color: var(--gm-text-secondary);
        margin-bottom: 8px;
        .time { font-weight: 700; color: var(--gm-text-muted); font-family: var(--font-mono); }
        &.active {
          color: #059669;
          font-weight: 600;
          background: #ECFDF5;
          padding: 4px 8px;
          border-radius: 6px;
        }
      }

      .code-log {
        font-family: var(--font-mono);
        font-size: 0.68rem;
        color: #38BDF8;
        display: flex;
        flex-direction: column;
        gap: 3px;
        margin-bottom: 10px;
      }

      .tech-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        margin-top: 8px;
        span {
          font-size: 0.65rem;
          background: #EFF6FF;
          color: #1D4ED8;
          padding: 2px 6px;
          border-radius: 4px;
        }
      }
    }

    .tree-container {
      background: #FFFFFF;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 14px;
      padding: 16px;
      width: 100%;
      text-align: center;
      box-shadow: 0 4px 16px rgba(15, 23, 42, 0.06);

      .tree-node {
        display: inline-block;
        padding: 4px 8px;
        background: #F1F5F9;
        border: 1px solid #CBD5E1;
        border-radius: 6px;
        font-family: var(--font-mono);
        font-size: 0.72rem;
        font-weight: 700;
        &.root { background: #FAF5FF; color: #7C3AED; border-color: #E9D5FF; }
        &.left { background: #EFF6FF; color: #1D4ED8; border-color: #BFDBFE; margin-right: 12px; }
        &.right { background: #ECFDF5; color: #059669; border-color: #A7F3D0; }
      }

      .tree-branches {
        margin: 12px 0;
      }

      .satire-quote {
        font-size: 0.75rem;
        font-style: italic;
        color: var(--gm-text-secondary);
        margin-top: 10px;
      }
    }

    .bench-comparison {
      background: #FFFFFF;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 14px;
      padding: 16px;
      width: 100%;
      box-shadow: 0 4px 16px rgba(15, 23, 42, 0.06);

      .bench-col {
        margin-bottom: 12px;
        .label { font-size: 0.72rem; font-weight: 600; color: var(--gm-text-primary); display: block; margin-bottom: 4px; }
        .bench-bar {
          height: 18px;
          border-radius: 4px;
          display: flex;
          align-items: center;
          padding: 0 8px;
          font-family: var(--font-mono);
          font-size: 0.68rem;
          font-weight: 700;
          color: white;
          &.m3 { width: 55%; background: #1D4ED8; }
          &.linux { width: 85%; background: #64748B; }
        }
      }

      .bench-footer {
        font-size: 0.68rem;
        color: var(--gm-text-muted);
        text-align: center;
        border-top: 1px solid #F1F5F9;
        padding-top: 8px;
      }
    }

    .transformer-box {
      background: #FFFFFF;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 14px;
      padding: 16px;
      width: 100%;
      text-align: center;
      box-shadow: 0 4px 16px rgba(15, 23, 42, 0.06);

      .formula-title { font-size: 0.75rem; font-weight: 700; color: #7C3AED; margin-bottom: 6px; }
      .formula-eq { font-family: var(--font-mono); font-size: 0.75rem; color: #1E293B; font-weight: 700; margin-bottom: 10px; }
      .matrix-grid {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        font-family: var(--font-mono);
        font-size: 0.68rem;
        .cell { padding: 4px 8px; border-radius: 4px; font-weight: 700; }
        .cell.q { background: #EFF6FF; color: #1D4ED8; }
        .cell.k { background: #ECFDF5; color: #059669; }
        .cell.a { background: #FFFBEB; color: #D97706; }
      }
      .code-log { font-family: var(--font-mono); font-size: 0.68rem; color: var(--gm-text-secondary); text-align: left; margin-top: 8px; }
    }

    .raft-cluster {
      background: #FFFFFF;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 14px;
      padding: 16px;
      width: 100%;
      text-align: center;
      box-shadow: 0 4px 16px rgba(15, 23, 42, 0.06);

      .raft-node {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 4px 10px;
        border-radius: 6px;
        font-size: 0.72rem;
        font-weight: 700;
        &.leader { background: #ECFDF5; color: #059669; border: 1px solid #A7F3D0; margin-bottom: 10px; }
        &.follower { background: #F1F5F9; color: #475569; margin: 0 4px; }
      }
      .quorum-txt { font-size: 0.68rem; color: #059669; font-weight: 600; margin-top: 8px; }
    }

    .audio-wave {
      position: absolute;
      bottom: 12px;
      left: 14px;
      display: flex;
      align-items: flex-end;
      gap: 3px;
      height: 14px;

      .bar {
        width: 3px;
        height: 100%;
        background: #1D4ED8;
        border-radius: 2px;
        animation: wave 1s ease-in-out infinite alternate;
      }
    }

    @keyframes wave {
      0% { height: 20%; }
      100% { height: 100%; }
    }

    .floating-action-rail {
      position: absolute;
      right: 12px;
      top: 50%;
      transform: translateY(-50%);
      display: flex;
      flex-direction: column;
      gap: 12px;
      z-index: 20;

      .action-btn {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.95);
        border: 1px solid var(--gm-border-subtle);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 4px 10px rgba(15, 23, 42, 0.1);
        transition: all 0.15s;

        .icon { font-size: 20px; color: var(--gm-text-secondary); }
        .count { font-size: 0.6rem; font-weight: 700; color: var(--gm-text-muted); margin-top: -2px; }

        &:hover {
          transform: scale(1.08);
          background: #FFFFFF;
        }

        &.like.active {
          background: #FEF2F2;
          border-color: #FECACA;
          .icon { color: #DC2626; font-variation-settings: 'FILL' 1; }
          .count { color: #DC2626; }
        }

        &.rewatch.active {
          background: #ECFDF5;
          border-color: #A7F3D0;
          .icon { color: #059669; }
          .count { color: #059669; }
          .spinning { animation: spin-once 0.6s ease-in-out; }
        }

        &.save.active {
          background: #FFFBEB;
          border-color: #FDE68A;
          .icon { color: #D97706; font-variation-settings: 'FILL' 1; }
          .count { color: #D97706; }
        }
      }
    }

    @keyframes spin-once {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .reel-footer-overlay {
      background: #FFFFFF;
      padding: 16px;
      z-index: 10;
      border-top: 1px solid var(--gm-border-subtle);

      .reel-title { font-size: 0.9rem; font-weight: 700; color: var(--gm-text-primary); margin-bottom: 4px; line-height: 1.3; }
      .reel-transcript { font-size: 0.72rem; color: var(--gm-text-secondary); margin-bottom: 8px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-style: italic; }
      .tags-container { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 8px; }
      .tag { font-size: 0.65rem; color: #1D4ED8; background: #EFF6FF; border: 1px solid #BFDBFE; padding: 2px 6px; border-radius: 4px; cursor: pointer; }
      .telemetry-bar { display: flex; align-items: center; gap: 12px; font-size: 0.68rem; color: var(--gm-text-muted); border-top: 1px solid #F1F5F9; padding-top: 6px; }
    }
  `]
})
export class ReelCardComponent {
  @Input() reel!: ReelDocument;
  session = inject(SessionService);

  getAvatarGradient(): string {
    if (!this.reel) return '#1D4ED8';
    return `linear-gradient(135deg, ${this.reel.thumbnailGradient[0]}, ${this.reel.thumbnailGradient[1]})`;
  }

  getReelVisualType(): string {
    if (!this.reel) return 'default';
    const id = this.reel.id;
    if (id.includes('java_gc')) return 'java_gc';
    if (id.includes('swe_vlog')) return 'swe_vlog';
    if (id.includes('remote_backend')) return 'remote_backend';
    if (id.includes('startup_cto')) return 'startup_cto';
    if (id.includes('leetcode')) return 'leetcode';
    if (id.includes('merge_conflict')) return 'merge_conflict';
    if (id.includes('laptop')) return 'laptop';
    if (id.includes('nvme')) return 'nvme_raid';
    if (id.includes('transformer')) return 'transformer';
    if (id.includes('lora')) return 'lora';
    if (id.includes('vector')) return 'vector_rag';
    if (id.includes('raft')) return 'raft';
    if (id.includes('kafka')) return 'kafka';
    if (id.includes('buffer_overflow')) return 'security';
    return 'default';
  }

  onAction(action: 'LIKE' | 'REWATCH' | 'SAVE' | 'SKIP') {
    this.session.recordAction(this.reel.id, action);
  }

  onTagClick(tag: string) {
    console.log(`Tag clicked: ${tag}`);
  }
}
