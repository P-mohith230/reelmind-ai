import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SessionService } from '../../core/services/session.service';
import { GraphNode, GraphEdge } from '../../core/models/reel.model';

@Component({
  selector: 'app-interest-graph',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="graph-view-container" role="region" aria-label="Semantic Interest Graph Visualization">
      <div class="graph-header">
        <div class="header-left">
          <div class="badge-pill">
            <span class="material-symbols-outlined">hub</span>
            <span>Dynamic Topological Map</span>
          </div>
          <h2>Semantic Interest Graph</h2>
          <p class="desc">
            Visualizing the multi-touchpoint semantic path: from surface reel interactions to synthesized latent engineering interests.
          </p>
        </div>

        <div class="graph-filters" role="toolbar" aria-label="Graph Node Filters">
          <button 
            class="filter-btn" 
            [class.active]="filterMode() === 'all'"
            [attr.aria-pressed]="filterMode() === 'all'"
            aria-label="Show all graph nodes"
            (click)="filterMode.set('all')">
            All Nodes ({{ totalNodesCount() }})
          </button>
          <button 
            class="filter-btn champion" 
            [class.active]="filterMode() === 'champion'"
            [attr.aria-pressed]="filterMode() === 'champion'"
            aria-label="Show champion resolution path only"
            (click)="filterMode.set('champion')">
            ⭐ Champion Resolution Path
          </button>
          <button 
            class="filter-btn approved" 
            [class.active]="filterMode() === 'approved'"
            [attr.aria-pressed]="filterMode() === 'approved'"
            aria-label="Show approved tech nodes only"
            (click)="filterMode.set('approved')">
            ✅ Approved Tech Only
          </button>
        </div>
      </div>

      <!-- Main Graph SVG Canvas (Light Mode) -->
      <div class="graph-canvas-box" *ngIf="graphData(); else noGraph">
        <svg class="graph-svg" viewBox="0 0 1000 520" role="img" aria-label="Interactive 4-Tier Knowledge Graph showing reel nodes, topic clusters, latent interests, and recommendations" tabindex="0">
          <defs>
            <!-- Pattern for subtle dot grid -->
            <pattern id="dot-grid" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="#E2E8F0" />
            </pattern>

            <!-- Line Gradients (Clean Editorial Palette) -->
            <linearGradient id="grad-blue-sky" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#1D4ED8" stop-opacity="0.85" />
              <stop offset="100%" stop-color="#0284C7" stop-opacity="0.85" />
            </linearGradient>
            <linearGradient id="grad-sky-amber" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#0284C7" stop-opacity="0.85" />
              <stop offset="100%" stop-color="#D97706" stop-opacity="0.95" />
            </linearGradient>
            <linearGradient id="grad-amber-green" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#D97706" stop-opacity="0.95" />
              <stop offset="100%" stop-color="#059669" stop-opacity="0.95" />
            </linearGradient>
          </defs>

          <!-- Background Dot Grid -->
          <rect width="1000" height="520" fill="url(#dot-grid)" />

          <!-- Level Column Dividers / Labels -->
          <g class="tier-labels">
            <text x="120" y="32" class="col-title">TIER 1: SURFACE REELS</text>
            <text x="360" y="32" class="col-title">TIER 2: TOPIC CLUSTERS</text>
            <text x="600" y="32" class="col-title highlight">TIER 3: INFERRED LATENT CORE</text>
            <text x="860" y="32" class="col-title">TIER 4: RECOMMENDATIONS</text>
          </g>

          <!-- Graph Edges (Connecting Bezier Curves) -->
          <g class="graph-edges">
            <path 
              *ngFor="let edge of visibleEdges()" 
              [attr.d]="getBezierPath(edge)" 
              [attr.stroke]="getEdgeStroke(edge)"
              [attr.stroke-width]="edge.isChampionPath ? 3.5 : 1.5"
              [attr.stroke-dasharray]="edge.isChampionPath ? 'none' : '4,4'"
              class="edge-path"
              [class.champion-edge]="edge.isChampionPath" />
          </g>

          <!-- Graph Nodes -->
          <g class="graph-nodes">
            <g 
              *ngFor="let node of visibleNodes()" 
              [attr.transform]="'translate(' + getNodeX(node) + ',' + getNodeY(node) + ')'"
              class="node-group"
              [class.core-node]="node.type === 'LATENT_INTEREST'"
              [class.selected]="selectedNode()?.id === node.id"
              tabindex="0"
              [attr.role]="'button'"
              [attr.aria-label]="node.type + ': ' + node.label + ' (Weight: ' + (node.weight * 100).toFixed(0) + '%)'"
              (mouseenter)="hoverNode($event, node)"
              (mouseleave)="leaveNode(node)"
              (focus)="hoverNode($event, node)"
              (blur)="leaveNode(node)"
              (keydown.enter)="hoverNode($event, node)"
              (keydown.escape)="leaveNode(node)">
              
              <!-- Outer Glow for Hover/Select -->
              <circle 
                *ngIf="selectedNode()?.id === node.id"
                r="30" 
                fill="none"
                [attr.stroke]="getNodeLightColor(node)"
                stroke-width="2"
                stroke-opacity="0.4"
                class="hover-pulse" />

              <!-- Node Halo / Circle -->
              <circle 
                [attr.r]="selectedNode()?.id === node.id ? 26 : 22" 
                [attr.fill]="getNodeLightColor(node)"
                class="node-circle" />

              <!-- Icon or Level Indicator -->
              <text text-anchor="middle" dy="5" fill="#FFFFFF" font-size="11" font-weight="700" class="node-icon">
                {{ getNodeSymbol(node) }}
              </text>

              <!-- Node Label Text Box -->
              <text 
                text-anchor="middle" 
                dy="40" 
                fill="#0F172A" 
                font-size="11" 
                font-weight="600"
                class="node-label">
                {{ truncateLabel(node.label) }}
              </text>
            </g>
          </g>
        </svg>

        <!-- Node Detail Hover Card Overlay (Light Mode, Flicker-Free) -->
        <div 
          class="node-hover-card" 
          *ngIf="selectedNode() as activeNode" 
          [style.left.px]="hoverCardPos.x" 
          [style.top.px]="hoverCardPos.y"
          role="tooltip"
          aria-live="polite">
          <div class="hover-card-header">
            <span class="type-tag" [style.background]="getNodeLightColor(activeNode)">{{ activeNode.type }}</span>
            <span class="weight-tag">Weight: {{ (activeNode.weight * 100).toFixed(0) }}%</span>
          </div>
          <h4 class="hover-title">{{ activeNode.label }}</h4>
          
          <div class="hover-body">
            <div *ngIf="activeNode.metadata?.tone">
              <span class="meta-label">Tone:</span> {{ activeNode.metadata?.tone }}
            </div>
            <div *ngIf="activeNode.metadata?.depth !== undefined">
              <span class="meta-label">Technical Depth:</span> {{ ((activeNode.metadata?.depth || 0) * 100).toFixed(0) }}%
            </div>
            <div *ngIf="activeNode.metadata?.taxonomy">
              <span class="meta-label">Taxonomy Path:</span>
              <div class="tax-path">
                <span *ngFor="let t of activeNode.metadata?.taxonomy; let last = last">{{ t }} {{ last ? '' : '→' }}</span>
              </div>
            </div>
            <div *ngIf="activeNode.metadata?.rejectionReason" class="rej-reason">
              <span class="meta-label">⚠️ Anti-Hype Flag:</span> {{ activeNode.metadata?.rejectionReason }}
            </div>
          </div>
        </div>
      </div>

      <ng-template #noGraph>
        <div class="no-graph-state">
          <span class="material-symbols-outlined icon">hub</span>
          <h3>No Interest Graph Generated Yet</h3>
          <p>Please interact with the reel stream and click <strong>Analyze My Scroll</strong>.</p>
          <button class="action-btn" (click)="session.setView('feed')" aria-label="Navigate to Reel Stream">Go to Reel Stream</button>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .graph-view-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .graph-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-wrap: wrap;
      gap: 16px;
      border-bottom: 1px solid var(--gm-border-subtle);
      padding-bottom: 16px;

      .badge-pill {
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
        letter-spacing: -0.01em;
      }

      .desc {
        font-size: 0.85rem;
        color: var(--gm-text-secondary);
        margin-top: 4px;
      }
    }

    .graph-filters {
      display: flex;
      gap: 8px;
    }

    .filter-btn {
      padding: 8px 14px;
      border-radius: 20px;
      border: 1px solid var(--gm-border-subtle);
      background: #FFFFFF;
      color: var(--gm-text-secondary);
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
      box-shadow: var(--shadow-sm);
      transition: all 0.15s;

      &:hover {
        background: #F1F5F9;
        color: var(--gm-text-primary);
      }

      &.active {
        background: #1D4ED8;
        color: white;
        border-color: #1D4ED8;
      }

      &.champion.active {
        background: #D97706;
        color: #FFFFFF;
        border-color: #D97706;
      }

      &.approved.active {
        background: #059669;
        color: white;
        border-color: #059669;
      }
    }

    .graph-canvas-box {
      position: relative;
      background: #FFFFFF;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 20px;
      padding: 16px;
      box-shadow: 0 4px 16px rgba(15, 23, 42, 0.06);
      overflow: hidden;
      min-height: 540px;
    }

    .graph-svg {
      width: 100%;
      height: 520px;
      overflow: visible;
      display: block;
    }

    .col-title {
      font-size: 10px;
      font-family: var(--font-mono);
      font-weight: 700;
      fill: #64748B;
      text-anchor: middle;
      letter-spacing: 0.08em;
      pointer-events: none;

      &.highlight {
        fill: #D97706;
      }
    }

    .edge-path {
      fill: none;
      pointer-events: none;
      transition: stroke-width 0.2s ease;

      &.champion-edge {
        filter: drop-shadow(0 2px 4px rgba(217, 119, 6, 0.25));
      }
    }

    .node-group {
      cursor: pointer;

      .node-circle {
        transition: r 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        filter: drop-shadow(0 2px 5px rgba(15, 23, 42, 0.12));
      }

      .node-icon, .node-label {
        pointer-events: none;
        user-select: none;
      }
    }

    .hover-pulse {
      animation: pulse-ring 1.5s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
    }

    @keyframes pulse-ring {
      0% { transform: scale(0.95); opacity: 0.8; }
      50% { transform: scale(1.1); opacity: 0.2; }
      100% { transform: scale(0.95); opacity: 0.8; }
    }

    /* Tooltip Card Overlay (Pointer-events: none to prevent mouse thrashing) */
    .node-hover-card {
      position: absolute;
      background: #FFFFFF;
      border: 1px solid var(--gm-border-subtle);
      border-radius: 12px;
      padding: 14px;
      width: 270px;
      box-shadow: 0 12px 28px rgba(15, 23, 42, 0.15);
      z-index: 100;
      pointer-events: none;
      transition: opacity 0.12s ease-out, transform 0.12s ease-out;
      transform: translateY(0);

      .hover-card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;
      }

      .type-tag {
        font-size: 0.65rem;
        font-weight: 700;
        color: white;
        padding: 2px 6px;
        border-radius: 4px;
      }

      .weight-tag {
        font-size: 0.7rem;
        color: var(--gm-text-muted);
      }

      .hover-title {
        font-size: 0.85rem;
        font-weight: 700;
        color: var(--gm-text-primary);
        margin-bottom: 8px;
        line-height: 1.35;
      }

      .hover-body {
        font-size: 0.75rem;
        color: var(--gm-text-secondary);
        display: flex;
        flex-direction: column;
        gap: 4px;

        .meta-label {
          font-weight: 600;
          color: var(--gm-text-muted);
        }

        .tax-path {
          color: #B45309;
          font-weight: 600;
          margin-top: 2px;
          line-height: 1.3;
        }

        .rej-reason {
          color: #DC2626;
          margin-top: 4px;
        }
      }
    }

    .no-graph-state {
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

      .icon {
        font-size: 48px;
        color: var(--gm-text-muted);
        margin-bottom: 12px;
      }

      h3 {
        font-size: 1.1rem;
        color: var(--gm-text-primary);
        margin-bottom: 6px;
      }

      p {
        font-size: 0.85rem;
        color: var(--gm-text-secondary);
        margin-bottom: 16px;
      }

      .action-btn {
        padding: 10px 20px;
        background: #1D4ED8;
        color: white;
        border: none;
        border-radius: 10px;
        font-weight: 600;
        cursor: pointer;
      }
    }
  `]
})
export class InterestGraphComponent {
  session = inject(SessionService);

  filterMode = signal<'all' | 'champion' | 'approved'>('all');
  selectedNode = signal<GraphNode | null>(null);
  hoverCardPos = { x: 50, y: 50 };

  graphData = computed(() => {
    return this.session.pipelineResult()?.graph || null;
  });

  totalNodesCount = computed(() => {
    return this.graphData()?.nodes.length || 0;
  });

  visibleNodes = computed(() => {
    const graph = this.graphData();
    if (!graph) return [];
    const mode = this.filterMode();

    if (mode === 'champion') {
      return graph.nodes.filter(n => n.type === 'LATENT_INTEREST' || n.metadata?.isChampion || n.level <= 2);
    }
    if (mode === 'approved') {
      return graph.nodes.filter(n => n.metadata?.isApproved !== false);
    }
    return graph.nodes;
  });

  visibleEdges = computed(() => {
    const graph = this.graphData();
    if (!graph) return [];
    const mode = this.filterMode();

    if (mode === 'champion') {
      return graph.edges.filter(e => e.isChampionPath);
    }
    return graph.edges;
  });

  getNodeX(node: GraphNode): number {
    switch (node.level) {
      case 1: return 120;
      case 2: return 360;
      case 3: return 600;
      case 4: return 860;
      default: return 500;
    }
  }

  getNodeY(node: GraphNode): number {
    const graph = this.graphData();
    if (!graph) return 260;

    const tierNodes = graph.nodes.filter(n => n.level === node.level);
    const index = tierNodes.findIndex(n => n.id === node.id);
    const total = tierNodes.length;

    const startY = 80;
    const endY = 460;
    if (total === 1) return (startY + endY) / 2;
    const step = (endY - startY) / (total - 1);
    return startY + index * step;
  }

  getBezierPath(edge: GraphEdge): string {
    const graph = this.graphData();
    if (!graph) return '';

    const sourceNode = graph.nodes.find(n => n.id === edge.source);
    const targetNode = graph.nodes.find(n => n.id === edge.target);
    if (!sourceNode || !targetNode) return '';

    const x1 = this.getNodeX(sourceNode);
    const y1 = this.getNodeY(sourceNode);
    const x2 = this.getNodeX(targetNode);
    const y2 = this.getNodeY(targetNode);

    const cx1 = x1 + (x2 - x1) * 0.5;
    const cy1 = y1;
    const cx2 = x1 + (x2 - x1) * 0.5;
    const cy2 = y2;

    return `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`;
  }

  getEdgeStroke(edge: GraphEdge): string {
    if (edge.source.includes('reel_')) return 'url(#grad-blue-sky)';
    if (edge.source.includes('topic_')) return 'url(#grad-sky-amber)';
    if (edge.source.includes('core')) return 'url(#grad-amber-green)';
    return '#1D4ED8';
  }

  getNodeLightColor(node: GraphNode): string {
    switch (node.type) {
      case 'REEL_NODE': return '#1D4ED8';
      case 'TOPIC_NODE': return '#0284C7';
      case 'LATENT_INTEREST': return '#D97706';
      case 'RECOMMENDED_TARGET': return node.metadata?.isApproved ? (node.metadata?.isChampion ? '#059669' : '#10B981') : '#64748B';
      default: return '#1D4ED8';
    }
  }

  getNodeSymbol(node: GraphNode): string {
    switch (node.type) {
      case 'REEL_NODE': return '▶';
      case 'TOPIC_NODE': return '⚡';
      case 'LATENT_INTEREST': return '🧠';
      case 'RECOMMENDED_TARGET': return node.metadata?.isApproved ? '⭐' : '✖';
      default: return '●';
    }
  }

  truncateLabel(label: string): string {
    if (label.length > 22) return label.substring(0, 20) + '...';
    return label;
  }

  hoverNode(event: Event, node: GraphNode) {
    const target = event.currentTarget as SVGElement | null;
    const container = document.querySelector('.graph-canvas-box') as HTMLElement | null;

    if (target && container) {
      const targetRect = target.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();

      let x = targetRect.left - containerRect.left + targetRect.width / 2 + 25;
      let y = targetRect.top - containerRect.top - 20;

      // Flip tooltip to the left if near right edge
      if (x + 280 > containerRect.width) {
        x = targetRect.left - containerRect.left - 290;
      }
      if (y + 190 > containerRect.height) {
        y = Math.max(10, containerRect.height - 210);
      }

      this.hoverCardPos = {
        x: Math.max(10, x),
        y: Math.max(10, y)
      };
    } else {
      const x = this.getNodeX(node);
      const y = this.getNodeY(node);
      this.hoverCardPos = {
        x: Math.min(x + 30, 680),
        y: Math.min(y - 20, 360)
      };
    }

    this.selectedNode.set(node);
  }

  leaveNode(node: GraphNode) {
    if (this.selectedNode()?.id === node.id) {
      this.selectedNode.set(null);
    }
  }
}
