export interface Community {
  id: string; name: string; slug: string; domain: string; description: string; contact: string;
  public_email: string; socials: string; logo: string; status: string; event_ids: string[]; demo: boolean;
}
export interface EventItem {
  id: string; title: string; slug: string; date: string | null; category: string; summary: string; description: string;
  speakers: string; participants: number | null; community_id: string | null; community_name: string;
  media_url: string; cover: string; source: string; status: string; demo: boolean;
}
export interface Stats { events: number; communities: number; years: string[]; categories: string[]; demo: boolean }
export interface Extraction {
  title: string | null; date: string | null; category: string | null; summary: string | null; description: string | null;
  speakers: string[]; participants: number | null; community: string | null; media_links: string[];
}
export interface Source { type: "event" | "community"; id: string; title: string; url: string }
export interface SyncStatus { last_sync: string | null; ok: boolean | null; message: string; events: number; communities: number; demo: boolean; history: { at: string; ok: boolean; message: string }[] }
export interface Dashboard { stats: Stats; sync: SyncStatus; notion: boolean; groq: boolean; drafts: number }
