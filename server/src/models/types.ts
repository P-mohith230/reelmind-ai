export interface GraphNodeMetadata {
  reelId?: string;
  tone?: string;
  depth?: number;
  subTopics?: string[];
  taxonomy?: string[];
  confidence?: string;
  isApproved?: boolean;
  isChampion?: boolean;
  hypeScore?: number;
  depthScore?: number;
  rejectionReason?: string;
  youtubeUrl?: string;
  channelTitle?: string;
  thumbnailUrl?: string;
  viewCount?: number;
  [key: string]: any;
}

export interface ReelDocument {
  id: string;
  title: string;
  creator: string;
  durationSeconds: number;
  transcript: string;
  surfaceTopic: string;
  category: 'Comedy' | 'Vlog' | 'Interview' | 'Hardware' | 'Tutorial' | 'HypeNews' | 'Gaming';
  tags: string[];
  thumbnailGradient: string[];
  hypeBaselineScore: number;
  technicalDepthBaseline: number;
  createdAt: string;
}

export interface ReelInteraction {
  interactionId: string;
  sessionId: string;
  reelId: string;
  action: 'WATCH' | 'LIKE' | 'REWATCH' | 'SAVE' | 'SKIP';
  watchTimeSeconds: number;
  totalDurationSeconds: number;
  completionRate: number;
  didLike: boolean;
  didSave: boolean;
  didRewatch: boolean;
  timestamp: string;
}

export interface ReelUnderstandingOutput {
  reelId: string;
  surfaceTopic: string;
  primaryDomain: string;
  subTopics: string[];
  tone: 'humor' | 'inspirational' | 'educational' | 'promotional' | 'critical' | 'informational';
  technicalDepthScore: number;
  apparentInterestSignal: string;
  hypeLevelScore: number;
}

export interface ContributingSignal {
  reelId: string;
  interactionWeight: number;
  observedSignal: string;
}

export interface LatentInterestOutput {
  inferredLatentInterest: string;
  interestTaxonomyPath: string[];
  reasoningChain: string;
  contributingSignals: ContributingSignal[];
  confidence: 'High' | 'Medium' | 'Low';
}

export interface QueryPlanOutput {
  underlyingInterest: string;
  searchQueries: string[];
  targetCategories: string[];
  searchPlanningReasoning: string;
}

export interface YouTubeCandidate {
  id: string;
  title: string;
  description: string;
  channelTitle: string;
  channelId?: string;
  publishedAt: string;
  thumbnailUrl: string;
  videoUrl: string;
  embedUrl: string;
  durationSeconds: number;
  viewCount: number;
  likeCount: number;
  commentCount?: number;
  source: 'youtube_live' | 'curated_fallback';
  searchQuery: string;
  isShortForm: boolean;
}

export interface RecommendationCandidate {
  candidateId: string;
  title: string;
  targetCategory: 'AI' | 'DSA' | 'Java' | 'HLD' | 'Cybersecurity' | 'Cloud' | 'Hardware' | 'Career' | 'Other';
  conceptualDepth: 'Beginner' | 'Intermediate' | 'Advanced';
  proposedBridgeExplanation: string;
  coreTechnicalFocus: string;
  youtubeCandidate?: YouTubeCandidate;
}

export interface QualityEvaluationOutput {
  candidateId: string;
  title: string;
  isApproved: boolean;
  hypeScore: number;
  technicalDepthScore: number;
  educationalValueScore: number;
  careerRelevanceScore: number;
  finalScore?: number;
  rejectionReason?: string;
  youtubeCandidate?: YouTubeCandidate;
  rubricBreakdown: {
    interestMatch: number;
    educationalValue: number;
    technicalDepth: number;
    credibility: number;
    careerUsefulness: number;
    novelty: number;
    antiHypeLevel: number;
  };
}

export interface PromptWarsOutput {
  currentReel: string;
  interestDetected: string;
  why: string;
  recommendedTechReel: string;
  category: 'AI' | 'DSA' | 'Java' | 'HLD' | 'Cybersecurity' | 'Cloud' | 'Hardware' | 'Career' | 'Other';
  whyThisRecommendation: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  confidence: 'High' | 'Medium' | 'Low';
  // Enriched YouTube fields
  youtubeVideoId?: string;
  youtubeVideoUrl?: string;
  youtubeChannelTitle?: string;
  youtubeThumbnailUrl?: string;
  youtubeViewCount?: number;
  isLiveYouTube?: boolean;
}

export interface GraphNode {
  id: string;
  label: string;
  type: 'REEL_NODE' | 'TOPIC_NODE' | 'LATENT_INTEREST' | 'RECOMMENDED_TARGET';
  level: number;
  weight: number;
  color: string;
  metadata?: GraphNodeMetadata;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  weight: number;
  isChampionPath: boolean;
}

export interface InterestGraph {
  sessionId: string;
  generatedAt: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface PipelineExecutionResult {
  sessionId: string;
  executionId: string;
  timestamp: string;
  isFallback: boolean;
  totalLatencyMs: number;
  promptWarsPayload: PromptWarsOutput;
  graph: InterestGraph;
  stage1_understanding: ReelUnderstandingOutput[];
  stage2_latentInterest: LatentInterestOutput;
  queryPlan?: QueryPlanOutput;
  youtubeCandidates?: YouTubeCandidate[];
  stage3_candidates: RecommendationCandidate[];
  stage4_evaluations: QualityEvaluationOutput[];
  auditTelemetry: {
    geminiModel: string;
    stageLatencies: Record<string, number>;
    championHypeScore: number;
    championDepthScore: number;
    trapSuccessfullyResolved: boolean;
    youtubeRetrievalLive: boolean;
    candidatesRetrievedCount: number;
  };
}
