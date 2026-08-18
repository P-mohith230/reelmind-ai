import { defaultReelSource } from '../src/sources/mock-reel-source';
import { ReelInteraction } from '../src/models/types';
import { runRecommendationPipeline } from '../src/pipeline/recommendation.pipeline';
import { defaultYouTubeService } from '../src/services/youtube.service';

async function runTest() {
  console.log('🧪 Testing Google ReelMind with Live YouTube Shorts Candidate Retrieval...\n');

  console.log(`📡 YouTube Service Configured: ${defaultYouTubeService.isConfigured() ? '✅ YES (Live API Mode)' : '⚠️ NO (Curated Fallback)'}`);

  const trapReels = await defaultReelSource.getFeedReels(4, 'trap_scenario');
  console.log(`Loaded ${trapReels.length} Trap Scenario Reels:`);
  trapReels.forEach((r, idx) => console.log(`  ${idx + 1}. [${r.id}] "${r.title}" (Topic: ${r.surfaceTopic})`));

  const interactions: ReelInteraction[] = trapReels.map((r, idx) => ({
    interactionId: `test_int_${idx}`,
    sessionId: 'test_session_youtube_trap',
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

  const result = await runRecommendationPipeline('test_session_youtube_trap', trapReels, interactions);

  console.log('\n========================================================');
  console.log('🎯 PROMPT WARS STANDARDIZED OUTPUT:');
  console.log('========================================================');
  console.log(`CURRENT REEL: ${result.promptWarsPayload.currentReel}`);
  console.log(`INTEREST DETECTED: ${result.promptWarsPayload.interestDetected}`);
  console.log(`WHY: ${result.promptWarsPayload.why}`);
  console.log(`RECOMMENDED TECH REEL: ${result.promptWarsPayload.recommendedTechReel}`);
  console.log(`CATEGORY: ${result.promptWarsPayload.category}`);
  console.log(`WHY THIS RECOMMENDATION: ${result.promptWarsPayload.whyThisRecommendation}`);
  console.log(`DIFFICULTY: ${result.promptWarsPayload.difficulty}`);
  console.log(`CONFIDENCE: ${result.promptWarsPayload.confidence}`);
  if (result.promptWarsPayload.youtubeVideoUrl) {
    console.log(`YOUTUBE URL: ${result.promptWarsPayload.youtubeVideoUrl}`);
    console.log(`CHANNEL: ${result.promptWarsPayload.youtubeChannelTitle}`);
    console.log(`LIVE YOUTUBE CANDIDATE: ${result.promptWarsPayload.isLiveYouTube ? 'YES 🟢' : 'NO (Fallback)'}`);
  }
  console.log('========================================================\n');

  console.log('🔍 YOUTUBE QUERY PLAN GENERATED:');
  result.queryPlan?.searchQueries.forEach((q, idx) => console.log(`  Query ${idx + 1}: "${q}"`));

  console.log(`\n📹 YOUTUBE CANDIDATES RETRIEVED (${result.youtubeCandidates?.length || 0}):`);
  result.youtubeCandidates?.forEach((c, idx) => {
    console.log(`  ${idx + 1}. [${c.id}] "${c.title}" by ${c.channelTitle} (${c.durationSeconds}s, ${c.viewCount} views)`);
  });

  console.log('\n📊 QUALITY & ANTI-HYPE EVALUATION:');
  result.stage4_evaluations.forEach(ev => {
    console.log(`  - "${ev.title}" [${ev.isApproved ? '✅ APPROVED' : '❌ REJECTED'}]: Hype=${ev.hypeScore.toFixed(2)}, Depth=${ev.technicalDepthScore.toFixed(2)}, FinalScore=${ev.finalScore || 'N/A'}`);
    if (ev.rejectionReason) {
      console.log(`    ⚠️ Reason: ${ev.rejectionReason}`);
    }
  });

  console.log('\n🌐 TOPOLOGY GRAPH:');
  console.log(`  Total Nodes: ${result.graph.nodes.length}`);
  console.log(`  Total Edges: ${result.graph.edges.length}`);

  console.log('\n🛡️ TRAP RESOLUTION CHECK:');
  if (result.auditTelemetry.trapSuccessfullyResolved) {
    console.log('  ✅ SUCCESS: Trap was successfully bypassed! Did not recommend redundant Java meme.');
    console.log(`  Inferred Broad Interest: "${result.stage2_latentInterest.inferredLatentInterest}"`);
  } else {
    console.error('  ❌ FAILED: Trap was not bypassed.');
    process.exit(1);
  }

  console.log('\n✅ All YouTube Shorts Candidate Retrieval tests PASSED cleanly!');
}

runTest().catch(err => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
