import type { Skill, Stats, Snapshot, HistoryPoint } from './types';

const B = '/api';
const json = (res: Response) => { if (!res.ok) throw new Error(`${res.status} ${res.statusText}`); return res.json(); };

export const getStats = (): Promise<Stats> => fetch(`${B}/stats`).then(json);
export const getTopDownloads = (limit = 100): Promise<Skill[]> => fetch(`${B}/top-downloads?limit=${limit}`).then(json);
export const getTopStars = (limit = 100): Promise<Skill[]> => fetch(`${B}/top-stars?limit=${limit}`).then(json);
export const getNewest = (): Promise<Skill[]> => fetch(`${B}/newest`).then(json);
export const search = (q: string): Promise<Skill[]> => fetch(`${B}/search?q=${encodeURIComponent(q)}`).then(json);
export const getSnapshots = (): Promise<string[]> => fetch(`${B}/snapshots`).then(json);
export const getSnapshot = (date: string): Promise<Snapshot> => fetch(`${B}/snapshots/${date}`).then(json);
export const getHistorySkills = (): Promise<{ slug: string; display_name: string }[]> => fetch(`${B}/history/skills`).then(json);
export const getHistory = (slug: string): Promise<HistoryPoint[]> => fetch(`${B}/history/${slug}`).then(json);
export const triggerCollect = (): Promise<{ success: boolean; date: string }> =>
  fetch(`${B}/collect`, { method: 'POST' }).then(json);
