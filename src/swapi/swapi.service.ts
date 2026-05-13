import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { firstValueFrom } from 'rxjs';
import { Movie } from '../movies/entities/movie.entity';
import { SyncResult, SwapiFilm } from './swapi.types';

@Injectable()
export class SwapiService {
  private readonly logger = new Logger(SwapiService.name);
  private readonly SWAPI_URL = 'https://www.swapi.tech/api/films';

  constructor(
    private readonly httpService: HttpService,
    @InjectRepository(Movie)
    private readonly movieRepository: Repository<Movie>,
    private readonly dataSource: DataSource,
  ) {}

  async syncMovies(): Promise<SyncResult> {
    this.logger.log('Starting SWAPI sync');

    let films: SwapiFilm[];

    try {
      const response = await firstValueFrom(
        this.httpService.get<{ result: SwapiFilm[] }>(this.SWAPI_URL),
      );
      films = response.data.result;
    } catch {
      this.logger.error('Failed to fetch films from SWAPI');
      throw new ServiceUnavailableException('SWAPI is currently unavailable');
    }

    const existingMovies = await this.movieRepository.find({
      select: ['episodeId'],
    });
    const existingEpisodeIds = new Set(existingMovies.map((m) => m.episodeId));

    const toCreate = films
      .filter((film) => !existingEpisodeIds.has(film.properties.episode_id))
      .map((film) => {
        const { properties } = film;
        return this.movieRepository.create({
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
      });

    const skipped = films.length - toCreate.length;

    if (toCreate.length > 0) {
      await this.dataSource.transaction(async (manager) => {
        await manager.save(toCreate);
      });
    }

    const syncedEpisodes = toCreate.map((m) => m.episodeId);

    this.logger.log(
      `Sync complete — synced: ${toCreate.length}, skipped: ${skipped}`,
    );

    return { synced: toCreate.length, skipped, syncedEpisodes };
  }
}
