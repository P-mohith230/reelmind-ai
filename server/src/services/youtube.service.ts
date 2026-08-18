import https from 'https';
import { YouTubeCandidate } from '../models/types';

export interface IYouTubeService {
  searchShortsCandidates(queries: string[], maxPerQuery?: number): Promise<YouTubeCandidate[]>;
  enrichVideoDetails(candidates: YouTubeCandidate[]): Promise<YouTubeCandidate[]>;
}

export class YouTubeService implements IYouTubeService {
  private apiKey: string;
  private cache: Map<string, { data: YouTubeCandidate[]; timestamp: number }> = new Map();
  private cacheTTLMs = 30 * 60 * 1000; // 30 minutes in-memory cache

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.YOUTUBE_API_KEY || '';
  }

  isConfigured(): boolean {
    return !!this.apiKey && this.apiKey.length > 10;
  }

  async searchShortsCandidates(queries: string[], maxPerQuery: number = 3): Promise<YouTubeCandidate[]> {
    return this.getCandidatesForQueries(queries, maxPerQuery);
  }

  async getCandidatesForQueries(queries: string[], maxPerQuery: number = 3): Promise<YouTubeCandidate[]> {
    if (!this.isConfigured()) {
      console.warn('[YouTubeService] No YOUTUBE_API_KEY configured. Using curated high-quality YouTube candidate pool.');
      return this.getFallbackCandidates(queries);
    }

    const allCandidates: YouTubeCandidate[] = [];
    const seenIds = new Set<string>();

    for (const query of queries) {
      const cacheKey = `search_${query}_${maxPerQuery}`;
      const cached = this.cache.get(cacheKey);

      if (cached && (Date.now() - cached.timestamp < this.cacheTTLMs)) {
        for (const cand of cached.data) {
          if (!seenIds.has(cand.id)) {
            seenIds.add(cand.id);
            allCandidates.push(cand);
          }
        }
        continue;
      }

      try {
        const queryCandidates = await this.executeSearchList(query, maxPerQuery);
        this.cache.set(cacheKey, { data: queryCandidates, timestamp: Date.now() });

        for (const cand of queryCandidates) {
          if (!seenIds.has(cand.id)) {
            seenIds.add(cand.id);
            allCandidates.push(cand);
          }
        }
      } catch (err) {
        console.error(`[YouTubeService] Search failed for query "${query}":`, err);
      }
    }

    if (allCandidates.length === 0) {
      console.warn('[YouTubeService] Live search yielded no candidates. Using fallback candidate pool.');
      return this.getFallbackCandidates(queries);
    }

    // Enrich candidates with exact durations, view counts, and details
    try {
      const enriched = await this.enrichVideoDetails(allCandidates);
      return enriched;
    } catch (err) {
      console.warn('[YouTubeService] Enrichment failed, returning raw search candidates:', err);
      return allCandidates;
    }
  }

  private executeSearchList(query: string, maxResults: number): Promise<YouTubeCandidate[]> {
    return new Promise((resolve, reject) => {
      // Append #shorts or shorts keyword for targeted short-form retrieval
      const effectiveQuery = query.toLowerCase().includes('short') ? query : `${query} #shorts`;
      const encodedQuery = encodeURIComponent(effectiveQuery);
      const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoDuration=short&maxResults=${maxResults}&q=${encodedQuery}&key=${this.apiKey}`;

      this.httpGetJson<any>(url)
        .then((data) => {
          if (!data.items || !Array.isArray(data.items)) {
            return resolve([]);
          }

          const candidates: YouTubeCandidate[] = data.items.map((item: any) => {
            const videoId = item.id?.videoId || item.id;
            const snippet = item.snippet || {};
            return {
              id: videoId,
              title: this.unescapeHtml(snippet.title || 'Untitled Tech Short'),
              description: snippet.description || '',
              channelTitle: snippet.channelTitle || 'YouTube Creator',
              publishedAt: snippet.publishedAt || new Date().toISOString(),
              thumbnailUrl: snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || '',
              videoUrl: `https://www.youtube.com/shorts/${videoId}`,
              embedUrl: `https://www.youtube.com/embed/${videoId}`,
              durationSeconds: 60, // default until enriched
              viewCount: 0,
              likeCount: 0,
              source: 'youtube_live',
              searchQuery: query,
              isShortForm: true
            };
          });

          resolve(candidates);
        })
        .catch(reject);
    });
  }

  async enrichVideoDetails(candidates: YouTubeCandidate[]): Promise<YouTubeCandidate[]> {
    if (!this.isConfigured() || candidates.length === 0) {
      return candidates;
    }

    const videoIds = candidates.map(c => c.id).join(',');
    const url = `https://www.googleapis.com/youtube/v3/videos?part=contentDetails,statistics,snippet&id=${videoIds}&key=${this.apiKey}`;

    try {
      const data = await this.httpGetJson<any>(url);
      if (!data.items || !Array.isArray(data.items)) {
        return candidates;
      }

      const itemMap = new Map<string, any>();
      for (const item of data.items) {
        itemMap.set(item.id, item);
      }

      return candidates.map(cand => {
        const enriched = itemMap.get(cand.id);
        if (!enriched) return cand;

        const durationStr = enriched.contentDetails?.duration || 'PT60S';
        const durationSeconds = this.parseIsoDuration(durationStr);
        const stats = enriched.statistics || {};

        return {
          ...cand,
          durationSeconds,
          viewCount: stats.viewCount ? parseInt(stats.viewCount, 10) : cand.viewCount,
          likeCount: stats.likeCount ? parseInt(stats.likeCount, 10) : cand.likeCount,
          isShortForm: durationSeconds <= 240
        };
      });
    } catch (err) {
      console.warn('[YouTubeService] Error enriching video details:', err);
      return candidates;
    }
  }

  private parseIsoDuration(duration: string): number {
    const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) return 60;
    const hours = parseInt(match[1] || '0', 10);
    const minutes = parseInt(match[2] || '0', 10);
    const seconds = parseInt(match[3] || '0', 10);
    return hours * 3600 + minutes * 60 + seconds;
  }

  private unescapeHtml(str: string): string {
    return str
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
  }

  private httpGetJson<T>(url: string): Promise<T> {
    return new Promise((resolve, reject) => {
      https.get(url, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          if (res.statusCode && res.statusCode >= 400) {
            return reject(new Error(`YouTube API returned status ${res.statusCode}: ${data}`));
          }
          try {
            resolve(JSON.parse(data) as T);
          } catch (e) {
            reject(new Error(`Failed to parse YouTube JSON: ${e}`));
          }
        });
      }).on('error', err => reject(err));
    });
  }

  getFallbackCandidates(queries: string[]): YouTubeCandidate[] {
    const queryStr = (queries || []).join(' ').toLowerCase();

    // If query is about AI / Machine Learning / Deep Learning
    if (queryStr.includes('ai') || queryStr.includes('transformer') || queryStr.includes('llm') || queryStr.includes('vector') || queryStr.includes('gpu')) {
      return [
        {
          id: "3EjtflUfXvg",
          title: "Transformer Architecture & Self-Attention Explained in 60 Seconds",
          description: "Understanding scaled dot-product attention, query-key-value vectors, and multi-head projection layers in modern generative models.",
          channelTitle: "AI Coffee Break",
          publishedAt: "2026-05-15T12:00:00Z",
          thumbnailUrl: "https://i.ytimg.com/vi/3EjtflUfXvg/hqdefault.jpg",
          videoUrl: "https://www.youtube.com/shorts/3EjtflUfXvg",
          embedUrl: "https://www.youtube.com/embed/3EjtflUfXvg",
          durationSeconds: 58,
          viewCount: 520000,
          likeCount: 42000,
          source: 'curated_fallback',
          searchQuery: queries[0] || 'transformer architecture shorts',
          isShortForm: true
        },
        {
          id: "eBghS9u5B7g",
          title: "Vector Search & High-Dimensional Embeddings in 100 Seconds #shorts",
          description: "How vector databases use approximate nearest neighbors (HNSW) to retrieve semantic context for LLMs.",
          channelTitle: "Fireship",
          publishedAt: "2026-04-10T10:00:00Z",
          thumbnailUrl: "https://i.ytimg.com/vi/eBghS9u5B7g/hqdefault.jpg",
          videoUrl: "https://www.youtube.com/shorts/eBghS9u5B7g",
          embedUrl: "https://www.youtube.com/embed/eBghS9u5B7g",
          durationSeconds: 55,
          viewCount: 890000,
          likeCount: 78000,
          source: 'curated_fallback',
          searchQuery: queries[1] || 'vector database rag',
          isShortForm: true
        },
        {
          id: "dKkQW09u5A1",
          title: "LoRA Fine-Tuning: Parameter-Efficient LLM Training Explained",
          description: "Low-Rank Adaptation allows fine-tuning 70B parameter models on consumer GPUs by updating low-rank decomposition matrices.",
          channelTitle: "StatQuest with Josh Starmer",
          publishedAt: "2026-03-20T14:00:00Z",
          thumbnailUrl: "https://i.ytimg.com/vi/dKkQW09u5A1/hqdefault.jpg",
          videoUrl: "https://www.youtube.com/shorts/dKkQW09u5A1",
          embedUrl: "https://www.youtube.com/embed/dKkQW09u5A1",
          durationSeconds: 60,
          viewCount: 340000,
          likeCount: 31000,
          source: 'curated_fallback',
          searchQuery: queries[2] || 'llm fine tuning optimization',
          isShortForm: true
        },
        {
          id: "hype_clickbait_ai",
          title: "10 Secret AI Tools That Will Replace All Coders Overnight! 🚀🤑",
          description: "No coding needed! Make $300k overnight with these top 10 AI prompt tools!",
          channelTitle: "GetRichQuick AI",
          publishedAt: "2026-08-01T08:00:00Z",
          thumbnailUrl: "https://i.ytimg.com/vi/placeholder/hqdefault.jpg",
          videoUrl: "https://www.youtube.com/watch?v=fake_hype",
          embedUrl: "https://www.youtube.com/embed/fake_hype",
          durationSeconds: 32,
          viewCount: 890000,
          likeCount: 1200,
          source: 'curated_fallback',
          searchQuery: 'ai career hype',
          isShortForm: true
        }
      ];
    }

    // Default: Software Engineering / Systems Architecture / HLD
    return [
      {
        id: "tIvCjH2ETzo",
        title: "SQL vs NoSQL is the WRONG Question (System Design Tips)",
        description: "Understanding read/write patterns, ACID transactions, and horizontal sharding when picking a database.",
        channelTitle: "Hello Interview",
        publishedAt: "2026-03-22T15:30:00Z",
        thumbnailUrl: "https://i.ytimg.com/vi/tIvCjH2ETzo/hqdefault.jpg",
        videoUrl: "https://www.youtube.com/shorts/tIvCjH2ETzo",
        embedUrl: "https://www.youtube.com/embed/tIvCjH2ETzo",
        durationSeconds: 59,
        viewCount: 290000,
        likeCount: 21900,
        source: 'curated_fallback',
        searchQuery: queries[0] || 'system design shorts',
        isShortForm: true
      },
      {
        id: "K2Sd8JCT-kU",
        title: "Rate Limiter System Design in Under 60 Seconds #techprep #programming #systemdesign",
        description: "How token bucket and sliding window rate limiting algorithms protect high-scale distributed APIs from cascading failures.",
        channelTitle: "TechPrep System Design",
        publishedAt: "2026-05-10T12:00:00Z",
        thumbnailUrl: "https://i.ytimg.com/vi/K2Sd8JCT-kU/hqdefault.jpg",
        videoUrl: "https://www.youtube.com/shorts/K2Sd8JCT-kU",
        embedUrl: "https://www.youtube.com/embed/K2Sd8JCT-kU",
        durationSeconds: 58,
        viewCount: 421000,
        likeCount: 38200,
        source: 'curated_fallback',
        searchQuery: queries[1] || 'distributed caching redis',
        isShortForm: true
      },
      {
        id: "fhVCssGJlR4",
        title: "System Design Interview Tips ✅ #Shorts #SystemDesign #Interview #SoftwareEngineering",
        description: "Essential architectural principles for scaling from 1,000 to 1,000,000 users without downtime.",
        channelTitle: "Gaurav Sen",
        publishedAt: "2026-04-18T10:00:00Z",
        thumbnailUrl: "https://i.ytimg.com/vi/fhVCssGJlR4/hqdefault.jpg",
        videoUrl: "https://www.youtube.com/shorts/fhVCssGJlR4",
        embedUrl: "https://www.youtube.com/embed/fhVCssGJlR4",
        durationSeconds: 54,
        viewCount: 680000,
        likeCount: 54100,
        source: 'curated_fallback',
        searchQuery: queries[2] || 'backend architecture',
        isShortForm: true
      },
      {
        id: "hype_clickbait_demo",
        title: "10 Secret AI Tools That Will Replace All Software Engineers by Next Month 🚀🤑",
        description: "No coding needed! Make $300k overnight with these top 10 AI prompt tools!",
        channelTitle: "GetRichQuick AI",
        publishedAt: "2026-08-01T08:00:00Z",
        thumbnailUrl: "https://i.ytimg.com/vi/placeholder/hqdefault.jpg",
        videoUrl: "https://www.youtube.com/watch?v=fake_hype",
        embedUrl: "https://www.youtube.com/embed/fake_hype",
        durationSeconds: 32,
        viewCount: 890000,
        likeCount: 1200,
        source: 'curated_fallback',
        searchQuery: 'ai career hype',
        isShortForm: true
      }
    ];
  }
}

export const defaultYouTubeService = new YouTubeService();
