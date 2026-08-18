import { ReelDocument } from '../models/types';
import { SEED_REELS } from '../data/seed-reels';

export interface IReelSource {
  getReelById(id: string): Promise<ReelDocument | undefined>;
  getFeedReels(limit?: number, preset?: string, category?: string): Promise<ReelDocument[]>;
  searchReels(query: string): Promise<ReelDocument[]>;
}

export class MockReelSource implements IReelSource {
  private reels: ReelDocument[] = [...SEED_REELS];

  async getReelById(id: string): Promise<ReelDocument | undefined> {
    return this.reels.find(r => r.id === id);
  }

  async getFeedReels(limit: number = 20, preset?: string, category?: string): Promise<ReelDocument[]> {
    let pool = [...this.reels];

    // Filter by category if requested
    if (category && category.toLowerCase() !== 'all') {
      const catLower = category.toLowerCase();
      pool = pool.filter(r => 
        r.category.toLowerCase() === catLower ||
        (catLower === 'vlog' && r.category.toLowerCase() === 'vlog') ||
        (catLower === 'systems' && (r.category.toLowerCase() === 'tutorial' && r.tags.some(t => t.includes('system') || t.includes('cloud') || t.includes('distributed')))) ||
        (catLower === 'ai' && r.tags.some(t => t.includes('ai') || t.includes('transformer') || t.includes('llm') || t.includes('vector'))) ||
        (catLower === 'hardware' && r.category.toLowerCase() === 'hardware') ||
        (catLower === 'comedy' && (r.category.toLowerCase() === 'comedy' || r.category.toLowerCase() === 'interview')) ||
        (catLower === 'security' && (r.tags.some(t => t.includes('security') || t.includes('cyber') || t.includes('memorysafety'))))
      );
      return pool.slice(0, limit);
    }

    if (preset === 'trap_scenario') {
      const trapReels = this.reels.filter(r => r.id.startsWith('reel_trap_'));
      const remaining = this.reels.filter(r => !r.id.startsWith('reel_trap_'));
      return [...trapReels, ...remaining].slice(0, limit);
    } else if (preset === 'ai_explorer') {
      const aiReels = this.reels.filter(r => r.id.startsWith('reel_ai_'));
      const remaining = this.reels.filter(r => !r.id.startsWith('reel_ai_'));
      return [...aiReels, ...remaining].slice(0, limit);
    }

    return pool.slice(0, limit);
  }

  async searchReels(query: string): Promise<ReelDocument[]> {
    const q = query.toLowerCase();
    return this.reels.filter(r => 
      r.title.toLowerCase().includes(q) || 
      r.transcript.toLowerCase().includes(q) ||
      r.tags.some(t => t.toLowerCase().includes(q))
    );
  }
}

export const defaultReelSource = new MockReelSource();
