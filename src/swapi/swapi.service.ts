import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { firstValueFrom } from 'rxjs';
import { Movie } from '../movies/entities/movie.entity';
import { SyncResult } from './swapi.types';

interface SwapiFilm {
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

@Injectable()
export class SwapiService {
  private readonly SWAPI_URL = 'https://www.swapi.tech/api/films';

  constructor(
    private readonly httpService: HttpService,
    @InjectRepository(Movie)
    private readonly movieRepository: Repository<Movie>,
  ) {}

  async syncMovies(): Promise<SyncResult> {
    const response = await firstValueFrom(
      this.httpService.get<{ result: SwapiFilm[] }>(this.SWAPI_URL),
    );

    const films = response.data.result;

    const existingMovies = await this.movieRepository.find();
    const existingEpisodeIds = new Set(existingMovies.map((m) => m.episodeId));

    let synced = 0;
    let skipped = 0;

    for (const film of films) {
      const { properties } = film;

      if (existingEpisodeIds.has(properties.episode_id)) {
        skipped++;
        continue;
      }

      const movie = this.movieRepository.create({
        episodeId: properties.episode_id,
        title: properties.title,
        openingCrawl: properties.opening_crawl,
        director: properties.director,
        producer: properties.producer,
        releaseDate: properties.release_date,
        characters: properties.characters,
        planets: properties.planets,
        starships: properties.starships,
        syncedFromSwapi: true,
      });

      await this.movieRepository.save(movie);
      synced++;
    }

    return { synced, skipped };
  }
}