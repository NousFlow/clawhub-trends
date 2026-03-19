export interface Skill {
  slug: string;
  display_name: string;
  summary: string;
  downloads: number;
  stars: number;
  owner_handle: string;
  created_at: string;
  updated_at: string;
  is_certified: boolean;
  clawhub_url: string;
  category?: string;
}

export interface Stats {
  total_skills: number;
  total_downloads: number;
  certified_count: number;
  categories: Record<string, number>;
}

export interface Snapshot {
  timestamp: string;
  date: string;
  stats: Stats;
  top_downloads: Skill[];
  top_stars: Skill[];
  newest: Skill[];
}

export interface HistoryPoint {
  date: string;
  downloads: number;
  stars: number;
  rank: number;
}
