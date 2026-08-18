# UI/UX Design Brief & Design System
## Google ReelMind — Intelligent Latent Interest Recommendation Agent

**Document Version:** 1.0.0  
**Project:** Google ReelMind (Google Prompt Wars Prototype)  
**Status:** Approved Architectural Specification  
**Author:** Lead UX Architect & UI Designer  

---

## 1. Design Philosophy: The Google-Native Aesthetic

The design of Google ReelMind is inspired by **Google’s Material Design 3 (M3)** and enterprise AI developer tools (such as Google Cloud Vertex AI, Google AI Studio, and Google Research). 

### 1.1 Core Principles
* **Restrained Intelligence:** Clean, high-contrast layouts where visual hierarchy communicates AI reasoning clearly without gratuitous visual noise.
* **Surface-to-Depth Narrative:** Visual design emphasizes the progression from **Surface Reel $\rightarrow$ Inferred Latent Interest $\rightarrow$ Foundational Recommendation**.
* **Zero Fluff & Anti-Hype:** Just as the algorithm rejects clickbait, the UI avoids generic AI tropes (no purple cosmic swirls, no over-the-top neon glassmorphism, no distracting 3D spheres).
* **Explainability First:** Visual tokens, color chips, and confidence meters are used to make complex multi-stage agent evaluations immediately understandable.

---

## 2. Color Palette & Thematic Tokens

The color system is derived from Google's core product palette, calibrated for high-contrast dark and light modes with WCAG AAA compliance for text readability.

### 2.1 Primary & Accent Palette

```css
/* Google Core Brand Tokens */
--gm-blue-primary: #1A73E8;       /* Primary CTA & Interactive Focus */
--gm-blue-surface: #E8F0FE;       /* Light tint background for chips */
--gm-green-accent: #1E8E3E;       /* Approved Tech Recommendations & High Depth */
--gm-green-surface: #E6F4EA;      /* Educational Value Indicator */
--gm-amber-warning: #F9AB00;      /* Latent Inferred Interest Core Node */
--gm-red-penalty: #D93025;        /* Anti-Hype Rejection & Clickbait Flag */

/* Dark Mode Neutral Tones (Google Cloud Studio Theme) */
--gm-bg-canvas: #121316;          /* Deep Obsidian Workspace Canvas */
--gm-surface-card: #1E1F24;       /* Primary Component Card Surface */
--gm-surface-elevated: #282A30;   /* Hover, Dialog & Drawer Surface */
--gm-border-subtle: #3C4043;      /* Dividers and Subtle Structural Outlines */

/* Text Hierarchy */
--gm-text-primary: #F1F3F4;       /* 90% White for Headings & Key Data */
--gm-text-secondary: #BDC1C6;     /* 70% Neutral for Labels & Descriptions */
--gm-text-muted: #80868B;         /* 50% Slate for Timestamps & Metadata */
--gm-code-accent: #8AB4F8;        /* Monospace Token Highlight */
```

---

## 3. Typography & Hierarchy

ReelMind uses **Google Sans / Inter** for standard UI elements and **JetBrains Mono** for AI reasoning traces, JSON payloads, and technical metrics.

```css
/* Font Families */
--font-sans: 'Google Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
--font-mono: 'JetBrains Mono', 'Roboto Mono', monospace;

/* Scale */
--text-display: 2rem (32px), font-weight: 700, line-height: 1.25;
--text-h1: 1.5rem (24px), font-weight: 600, line-height: 1.3;
--text-h2: 1.25rem (20px), font-weight: 600, line-height: 1.4;
--text-body: 0.9375rem (15px), font-weight: 400, line-height: 1.5;
--text-caption: 0.8125rem (13px), font-weight: 500, line-height: 1.4;
--text-mono-tag: 0.75rem (12px), font-weight: 600, letter-spacing: 0.05em;
```

---

## 4. Key Component Design Specifications

---

### 4.1 Reel Card (Simulated Vertical Video Player)
* **Dimensions:** Fixed 9:16 aspect ratio (340px width $\times$ 600px height on desktop; 100vw on mobile).
* **Surface:** `#1E1F24` background with rounded corners (`16px`) and subtle drop shadow (`0 8px 24px rgba(0,0,0,0.3)`).
* **Header:** Creator avatar, verified checkmark, handle (`@dev_humor`), and genre chip (`[Comedy / Programming]`).
* **Main Visual:** Animated CSS canvas depicting the reel scenario (e.g., animated Java Garbage Collector bar chart, or side-by-side laptop benchmark visualizer).
* **Overlay Footer:** High-contrast text box with Title, Transcript Snippet, and `#Tags`.
* **Action Rail (Right-Aligned Floating Pills):**
  * `Like` Button with count badge and red heart burst animation.
  * `Rewatch` Button with spinning loop icon.
  * `Save` Button with bookmark toggle.
  * `Next` Button with smooth vertical swipe animation.

---

### 4.2 Real-Time Agent Reasoning Stepper (`Thinking Room`)
* **Visual Style:** Minimalist collapsible stepper with status pulses.
* **States:**
  * `Pending`: Muted gray outline with empty circle.
  * `Executing`: Google Blue pulse animation with spinning token stream indicator.
  * `Completed`: Emerald checkmark badge with duration tag (`842ms`).
* **Content:** Displays live micro-summaries such as:
  * `Reel 1-4 parsed: Detected Java syntax, SWE lifestyle, DSA satire.`
  * `Cross-synthesizing: 94% semantic convergence on Software Engineering.`
  * `Evaluating Candidates: 1 candidate rejected (Hype Score 0.92 > 0.50).`

---

### 4.3 Interactive Dynamic Interest Graph Canvas
* **Dimensions:** 100% width $\times$ 420px height interactive SVG / HTML5 Canvas.
* **Nodes Topology:**
  1. **Surface Reel Nodes (Purple - `#9C27B0`):** 4 nodes positioned on the left perimeter.
  2. **Extracted Topic Nodes (Blue - `#1A73E8`):** Intermediate cluster in center-left.
  3. **Latent Inferred Core (Amber - `#F9AB00`):** Pulsing centerpiece node with gold halo: **"Software Engineering & Systems"**.
  4. **Target Recommendation Nodes (Emerald - `#1E8E3E`):** Right perimeter destination nodes.
* **Edges:** Dynamic SVG bezier curves with animated marching dashes representing weighted semantic connections.
* **Hover Interaction:** Highlights the complete path from the original Java meme directly to the System Design recommendation.

---

### 4.4 Anti-Hype Quality Score Meter
* **Visual Format:** Semi-circular radial gauge or linear segmented multi-bar.
* **Metrics Displayed:**
  * **Hype Level:** Red/Amber meter ($0.00$ to $1.00$). Score $<0.20$ receives a green **"Certified Clean"** badge.
  * **Technical Depth:** Blue/Emerald meter ($0.00$ to $1.00$). Score $>0.80$ receives a **"Deep Technical Rigor"** badge.
  * **Educational Utility:** 5-star rating icon row.
* **Clickbait Penalty Flag:** If a rejected candidate is inspected, a red callout displays:
  * ❌ *Rejected: "10 AI Tools to Get Hired Fast" — Reason: Excessive buzzword density (0.92), low conceptual depth (0.14).*

---

### 4.5 Prompt Wars Standardized Recommendation Card
* **Container:** 2px border in Google Blue (`#1A73E8`) with subtle ambient gradient glow.
* **Section Headers:** Uppercase monospace labels in neutral slate (`#80868B`).
* **Content Blocks:** High-contrast, clean typography formatted exactly per the competition output contract.
* **Quick-Actions:**
  * `[📋 Copy Formatted Block]` button with toast notification.
  * `[🔗 Explore Graph Connection]` button linking to the node visualizer.

---

## 5. Responsive Layout Breakpoints

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ DESKTOP (> 1200px): Dual Pane Layout                                       │
│ ┌──────────────────────┐ ┌───────────────────────────────────────────────┐ │
│ │  Simulated Reel Feed │ │  Live Pipeline & Interest Graph Canvas        │ │
│ │  (340px Fixed Width) │ │  + Prompt Wars Final Recommendation Card      │ │
│ └──────────────────────┘ └───────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────────────┐
│ TABLET & MOBILE (< 1024px): Tabbed Swipeable Navigation                    │
│ [ 📱 1. Feed ]  ➔  [ 🧠 2. Thinking Room ]  ➔  [ 🎯 3. Recommendation ]    │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## 6. Accessibility & Usability Standards (WCAG 2.1 AA)

* **Contrast Ratio:** Text on background surfaces exceeds $7:1$ for body text and $4.5:1$ for large titles.
* **Keyboard Navigation:** Full tab-order traversal across all feed action buttons (`Like`, `Save`, `Next`), graph nodes, and inspector tabs.
* **Reduced Motion Support:** Respects `prefers-reduced-motion: reduce` by replacing particle animations with static high-contrast indicators.

---
*End of Document 04 — UI/UX DESIGN BRIEF*
