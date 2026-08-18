import { 
  ReelUnderstandingOutput, 
  LatentInterestOutput, 
  QualityEvaluationOutput, 
  GraphNode, 
  GraphEdge, 
  InterestGraph 
} from '../models/types';

export function buildInterestGraph(
  sessionId: string,
  understandings: ReelUnderstandingOutput[],
  latentInterest: LatentInterestOutput,
  evaluations: QualityEvaluationOutput[],
  championCandidateId: string
): InterestGraph {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];

  // Level 1: Surface Watched Reels (Purple)
  understandings.forEach((u, index) => {
    const reelNodeId = `node_reel_${u.reelId}`;
    nodes.push({
      id: reelNodeId,
      label: u.surfaceTopic,
      type: 'REEL_NODE',
      level: 1,
      weight: 0.8,
      color: '#9C27B0',
      metadata: {
        reelId: u.reelId,
        tone: u.tone,
        depth: u.technicalDepthScore
      }
    });

    // Level 2: Intermediate Topics (Blue)
    const primaryTopicId = `node_topic_${index}`;
    nodes.push({
      id: primaryTopicId,
      label: u.primaryDomain,
      type: 'TOPIC_NODE',
      level: 2,
      weight: 0.75,
      color: '#1A73E8',
      metadata: {
        subTopics: u.subTopics
      }
    });

    // Edge from Reel to Topic
    edges.push({
      id: `edge_${reelNodeId}_to_${primaryTopicId}`,
      source: reelNodeId,
      target: primaryTopicId,
      label: 'Context',
      weight: 0.8,
      isChampionPath: true
    });
  });

  // Level 3: Inferred Latent Core Node (Amber / Gold)
  const coreLatentNodeId = 'node_core_latent_interest';
  nodes.push({
    id: coreLatentNodeId,
    label: latentInterest.inferredLatentInterest,
    type: 'LATENT_INTEREST',
    level: 3,
    weight: 1.0,
    color: '#F9AB00',
    metadata: {
      taxonomy: latentInterest.interestTaxonomyPath,
      confidence: latentInterest.confidence
    }
  });

  // Connect Topics to Latent Core
  understandings.forEach((_, index) => {
    const primaryTopicId = `node_topic_${index}`;
    edges.push({
      id: `edge_${primaryTopicId}_to_core`,
      source: primaryTopicId,
      target: coreLatentNodeId,
      label: 'Synthesizes',
      weight: 0.9,
      isChampionPath: true
    });
  });

  // Level 4: Recommended Target YouTube Shorts Nodes (Emerald for Approved, Gray for Rejected)
  evaluations.forEach(ev => {
    const isChampion = ev.candidateId === championCandidateId;
    const targetNodeId = `node_target_${ev.candidateId}`;
    const yt = ev.youtubeCandidate;
    
    nodes.push({
      id: targetNodeId,
      label: ev.title,
      type: 'RECOMMENDED_TARGET',
      level: 4,
      weight: isChampion ? 1.0 : (ev.finalScore || 0.6),
      color: ev.isApproved ? (isChampion ? '#1E8E3E' : '#34A853') : '#5F6368',
      metadata: {
        isApproved: ev.isApproved,
        isChampion,
        hypeScore: ev.hypeScore,
        depthScore: ev.technicalDepthScore,
        rejectionReason: ev.rejectionReason,
        youtubeUrl: yt?.videoUrl,
        channelTitle: yt?.channelTitle,
        thumbnailUrl: yt?.thumbnailUrl,
        viewCount: yt?.viewCount
      }
    });

    // Edge from Latent Core to Target
    edges.push({
      id: `edge_core_to_${targetNodeId}`,
      source: coreLatentNodeId,
      target: targetNodeId,
      label: ev.isApproved ? (isChampion ? '⭐ Champion Recommendation' : 'YouTube Candidate') : '❌ Filtered (Hype)',
      weight: isChampion ? 1.0 : 0.5,
      isChampionPath: isChampion
    });
  });

  return {
    sessionId,
    generatedAt: new Date().toISOString(),
    nodes,
    edges
  };
}
