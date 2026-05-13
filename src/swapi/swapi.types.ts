export interface SwapiFilm {
  properties: {
    episode_id: number;
    title: string;
    opening_crawl: string;
    director: string;
    producer: string;
    release_date: string;
    characters: string[];
    planets: string[];
    starships: string[];
  };
}

export interface SyncResult {
  synced: number;
  skipped: number;
  syncedEpisodes: number[];
}
