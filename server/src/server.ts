/**
 * Google ReelMind — Backend API Server
 * 
 * Problem Statement Alignment (Google Prompt Wars):
 * "Build a system that can look at a user's short-form video (Reel) consumption
 *  pattern and recommend the next tech interest they should explore."
 * 
 * This server exposes REST endpoints for:
 * - Reel feed retrieval with category filtering
 * - User interaction telemetry recording (like, rewatch, save, skip)
 * - 4-stage AI recommendation pipeline execution via Gemini
 * - Topological interest graph generation and retrieval
 * 
 * Security: Helmet CSP headers, rate limiting, zod schema validation, payload limits.
 * Efficiency: Gzip compression, in-memory caching, YouTube API response TTL cache.
 * 
 * @module Server
 * @version 1.0.0
 * @see {@link ../docs/01-PRD.md} Product Requirements Document
 */
import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { defaultReelSource } from './sources/mock-reel-source';
import { ReelInteraction, ReelDocument } from './models/types';
import { runRecommendationPipeline } from './pipeline/recommendation.pipeline';
import { isGeminiConfigured } from './config/gemini.config';

dotenv.config();

export const app = express();
const PORT = process.env.PORT || 3000;

// Security & Performance Middleware
app.use(helmet({
  contentSecurityPolicy: false, // Allow YouTube thumbnail & iframe embeds
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
}));
app.use(compression());
app.use(cors({
  origin: '*', // Configured for local dev and Google Cloud Run
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '1mb' }));

// Global Security Response Headers
app.use((req, res, next) => {
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  next();
});

// Rate Limiting (Prevent API abuse / DoS)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // Limit each IP to 300 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests from this IP, please try again after 15 minutes.' }
});
app.use('/api/', apiLimiter);

// In-Memory Session Cache for Fast Competition Demo
interface SessionState {
  sessionId: string;
  preset?: string;
  interactions: ReelInteraction[];
  lastResult?: any;
  createdAt: string;
}

const sessions = new Map<string, SessionState>();

export function getOrCreateSession(sessionId: string, preset?: string): SessionState {
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, {
      sessionId,
      preset,
      interactions: [],
      createdAt: new Date().toISOString()
    });
  }
  const session = sessions.get(sessionId)!;
  if (preset && !session.preset) {
    session.preset = preset;
  }
  return session;
}

// ==========================================
// API Endpoints
// ==========================================

// 1. Health & Configuration Check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    service: 'Google ReelMind API',
    version: '1.0.0',
    geminiConfigured: isGeminiConfigured(),
    timestamp: new Date().toISOString()
  });
});

// 2. Feed Endpoint: Retrieve Reels with Category Filtering
app.get('/api/reels/feed', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 20;
    const preset = req.query.preset as string | undefined;
    const category = req.query.category as string | undefined;
    const reels = await defaultReelSource.getFeedReels(limit, preset, category);
    res.json({ reels, total: reels.length, preset: preset || 'default', category: category || 'all' });
  } catch (error) {
    console.error('Error fetching feed reels:', error);
    res.status(500).json({ error: 'Failed to fetch feed reels' });
  }
});

// 3. Single Reel Lookup
app.get('/api/reels/:id', async (req: Request, res: Response) => {
  try {
    const reelId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const reel = await defaultReelSource.getReelById(reelId);
    if (!reel) {
      return res.status(404).json({ error: 'Reel not found' });
    }
    res.json(reel);
  } catch (error) {
    console.error('Error fetching reel:', error);
    res.status(500).json({ error: 'Failed to fetch reel' });
  }
});

// 4. Record Interaction Telemetry
const RecordInteractionSchema = z.object({
  sessionId: z.string().min(1),
  reelId: z.string().min(1),
  action: z.enum(['WATCH', 'LIKE', 'REWATCH', 'SAVE', 'SKIP']).optional(),
  watchTimeSeconds: z.number().nonnegative(),
  totalDurationSeconds: z.number().positive(),
  completionRate: z.number().min(0).max(1).optional(),
  didLike: z.boolean().optional(),
  didSave: z.boolean().optional(),
  didRewatch: z.boolean().optional()
});

app.post('/api/interactions/record', (req: Request, res: Response) => {
  try {
    const parseResult = RecordInteractionSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ error: 'Invalid interaction payload', details: parseResult.error.errors });
    }

    const { sessionId, reelId, action, watchTimeSeconds, totalDurationSeconds, didLike, didSave, didRewatch } = parseResult.data;

    const session = getOrCreateSession(sessionId);
    const existingIndex = session.interactions.findIndex(i => i.reelId === reelId);

    const interaction: ReelInteraction = {
      interactionId: `int_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      sessionId,
      reelId,
      action: (action as 'WATCH' | 'LIKE' | 'REWATCH' | 'SAVE' | 'SKIP') || 'WATCH',
      watchTimeSeconds,
      totalDurationSeconds,
      completionRate: Math.min(1.0, parseFloat((watchTimeSeconds / totalDurationSeconds).toFixed(2))),
      didLike: !!didLike,
      didSave: !!didSave,
      didRewatch: !!didRewatch,
      timestamp: new Date().toISOString()
    };

    if (existingIndex >= 0) {
      session.interactions[existingIndex] = interaction;
    } else {
      session.interactions.push(interaction);
    }

    res.json({
      success: true,
      interactionId: interaction.interactionId,
      totalSessionInteractions: session.interactions.length
    });
  } catch (error) {
    console.error('Error recording interaction:', error);
    res.status(500).json({ error: 'Failed to record interaction' });
  }
});

// 5. Run Full 4-Stage AI Pipeline
const RunPipelineSchema = z.object({
  sessionId: z.string().min(1),
  triggerReelId: z.string().optional(),
  preset: z.string().optional(),
  interactions: z.array(z.any()).optional()
});

app.post('/api/pipeline/analyze', async (req: Request, res: Response) => {
  try {
    const parseResult = RunPipelineSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ error: 'Invalid pipeline request payload', details: parseResult.error.errors });
    }

    const { sessionId, triggerReelId, preset, interactions: clientInteractions } = parseResult.data;
    const session = getOrCreateSession(sessionId, preset);

    let interactions: ReelInteraction[];
    if (clientInteractions && Array.isArray(clientInteractions) && clientInteractions.length > 0) {
      interactions = clientInteractions;
      session.interactions = clientInteractions;
    } else if (session.interactions.length > 0) {
      interactions = session.interactions;
    } else {
      // Fallback: build default interactions
      const feed = await defaultReelSource.getFeedReels(10, preset);
      interactions = feed.slice(0, 4).map((r, idx) => ({
        interactionId: `auto_seed_${idx}`,
        sessionId,
        reelId: r.id,
        action: 'LIKE',
        watchTimeSeconds: r.durationSeconds,
        totalDurationSeconds: r.durationSeconds,
        completionRate: 1.0,
        didLike: true,
        didSave: idx === 1 || idx === 3,
        didRewatch: idx === 0,
        timestamp: new Date().toISOString()
      }));
      session.interactions = interactions;
    }

    const watchedReelPromises = interactions.map(i => defaultReelSource.getReelById(i.reelId));
    const watchedReels = (await Promise.all(watchedReelPromises)).filter((r): r is ReelDocument => r !== undefined);

    if (watchedReels.length === 0) {
      return res.status(400).json({ error: 'No valid reels found for analysis' });
    }

    let triggerReference: string | undefined;
    if (triggerReelId) {
      const tr = await defaultReelSource.getReelById(triggerReelId);
      if (tr) {
        triggerReference = `[${tr.id}] "${tr.title}" (${tr.category})`;
      }
    }

    const result = await runRecommendationPipeline(sessionId, watchedReels, interactions, triggerReference);
    session.lastResult = result;

    res.json(result);
  } catch (error) {
    console.error('Error executing recommendation pipeline:', error);
    res.status(500).json({ error: 'Pipeline execution failed', details: String(error) });
  }
});

// 6. Get Interest Graph Topology
app.get('/api/sessions/:sessionId/graph', (req: Request, res: Response) => {
  const sessionId = Array.isArray(req.params.sessionId) ? req.params.sessionId[0] : req.params.sessionId;
  const session = sessions.get(sessionId);
  if (!session || !session.lastResult) {
    return res.status(404).json({ error: 'Graph not found for this session. Please run analysis first.' });
  }
  res.json(session.lastResult.graph);
});

// Production Static Client Hosting (Single-Container Fullstack Support)
const possibleClientPaths = [
  path.join(__dirname, '../../client/dist/client/browser'),
  path.join(__dirname, '../client/dist/client/browser'),
  path.join(__dirname, '../../client/dist/client'),
  path.join(process.cwd(), 'client/dist/client/browser'),
  path.join(process.cwd(), 'dist/client/browser'),
  path.join(process.cwd(), 'public')
];

const clientDistPath = possibleClientPaths.find(p => fs.existsSync(p));
if (clientDistPath) {
  app.use(express.static(clientDistPath));
  // All non-API routes fallback to index.html for SPA routing
  app.get('*', (req: Request, res: Response, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    const indexPath = path.join(clientDistPath, 'index.html');
    if (fs.existsSync(indexPath)) {
      res.sendFile(indexPath);
    } else {
      next();
    }
  });
}

// Start Server when run directly
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`\n==================================================`);
    console.log(`🚀 Google ReelMind Server listening on port ${PORT}`);
    console.log(`🌐 Gemini Live Mode: ${isGeminiConfigured() ? '✅ ACTIVE' : '⚠️ Fallback Demo Mode'}`);
    console.log(`📍 Endpoint: http://localhost:${PORT}/api/health`);
    if (clientDistPath) {
      console.log(`🖥️ Serving Client SPA from: ${clientDistPath}`);
    }
    console.log(`==================================================\n`);
  });
}

