import { buildInterestGraph } from '../../src/pipeline/graph-builder';
import { ReelUnderstandingOutput, LatentInterestOutput, QualityEvaluationOutput } from '../../src/models/types';

describe('Graph Builder Pipeline (Topological Knowledge Graph Construction)', () => {
  const mockUnderstandings: ReelUnderstandingOutput[] = [
    {
      reelId: 'reel_01',
      surfaceTopic: 'Java Garbage Collection',
      primaryDomain: 'Programming Languages & Runtimes',
      subTopics: ['JVM', 'Garbage Collection', 'Memory Management'],
      tone: 'humor',
      technicalDepthScore: 0.45,
      apparentInterestSignal: 'Understands backend runtime memory issues',
      hypeLevelScore: 0.1
    },
    {
      reelId: 'reel_02',
      surfaceTopic: 'Google SWE Day in the Life',
      primaryDomain: 'Software Engineering Career',
      subTopics: ['System Design', 'Code Review', 'Cloud Deployment'],
      tone: 'educational',
      technicalDepthScore: 0.55,
      apparentInterestSignal: 'Curious about large-scale software engineering systems',
      hypeLevelScore: 0.15
    }
  ];

  const mockLatentInterest: LatentInterestOutput = {
    inferredLatentInterest: 'Professional Software Engineering & Backend Systems Architecture',
    interestTaxonomyPath: ['Computer Science', 'Software Engineering', 'Distributed Systems'],
    reasoningChain: 'Multi-touchpoint synthesis demonstrates core interest in backend distributed architecture.',
    contributingSignals: [],
    confidence: 'High'
  };

  const mockEvaluations: QualityEvaluationOutput[] = [
    {
      candidateId: 'yt_01',
      title: 'SQL vs NoSQL is the WRONG Question (System Design Tips)',
      isApproved: true,
      hypeScore: 0.10,
      technicalDepthScore: 0.85,
      educationalValueScore: 0.90,
      careerRelevanceScore: 0.92,
      finalScore: 0.87,
      rubricBreakdown: {
        interestMatch: 0.92,
        educationalValue: 0.90,
        technicalDepth: 0.85,
        credibility: 0.90,
        careerUsefulness: 0.92,
        novelty: 0.80,
        antiHypeLevel: 0.90
      }
    },
    {
      candidateId: 'yt_02',
      title: '10x Dev Secret Trick AI Hack',
      isApproved: false,
      rejectionReason: 'Excessive sensationalism and buzzwords without technical rigor.',
      hypeScore: 0.90,
      technicalDepthScore: 0.20,
      educationalValueScore: 0.30,
      careerRelevanceScore: 0.40,
      finalScore: 0.32,
      rubricBreakdown: {
        interestMatch: 0.40,
        educationalValue: 0.30,
        technicalDepth: 0.20,
        credibility: 0.30,
        careerUsefulness: 0.40,
        novelty: 0.20,
        antiHypeLevel: 0.10
      }
    }
  ];

  it('should build a 4-tier knowledge graph with valid nodes and connecting edges', () => {
    const graph = buildInterestGraph(
      'session_test_graph',
      mockUnderstandings,
      mockLatentInterest,
      mockEvaluations,
      'yt_01'
    );

    expect(graph).toBeDefined();
    expect(graph.sessionId).toBe('session_test_graph');
    expect(graph.nodes.length).toBeGreaterThanOrEqual(5);
    expect(graph.edges.length).toBeGreaterThanOrEqual(4);

    // Verify Tier 1: Reel nodes
    const reelNodes = graph.nodes.filter(n => n.level === 1);
    expect(reelNodes.length).toBe(2);
    expect(reelNodes[0].type).toBe('REEL_NODE');

    // Verify Tier 2: Topic nodes
    const topicNodes = graph.nodes.filter(n => n.level === 2);
    expect(topicNodes.length).toBeGreaterThanOrEqual(2);
    expect(topicNodes[0].type).toBe('TOPIC_NODE');

    // Verify Tier 3: Latent core node
    const coreNodes = graph.nodes.filter(n => n.level === 3);
    expect(coreNodes.length).toBe(1);
    expect(coreNodes[0].type).toBe('LATENT_INTEREST');
    expect(coreNodes[0].label).toBe(mockLatentInterest.inferredLatentInterest);

    // Verify Tier 4: Recommendation candidate nodes
    const recNodes = graph.nodes.filter(n => n.level === 4);
    expect(recNodes.length).toBe(2);
    expect(recNodes[0].type).toBe('RECOMMENDED_TARGET');

    // Verify champion path exists on edges
    const championEdges = graph.edges.filter(e => e.isChampionPath);
    expect(championEdges.length).toBeGreaterThanOrEqual(1);
  });

  it('should handle edge cases with empty understandings and single candidate gracefully', () => {
    const emptyGraph = buildInterestGraph(
      'session_empty',
      [],
      mockLatentInterest,
      [mockEvaluations[0]],
      'yt_01'
    );

    expect(emptyGraph).toBeDefined();
    expect(emptyGraph.nodes.length).toBeGreaterThan(0);
  });
});
