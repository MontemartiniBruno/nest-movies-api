import { Test, TestingModule } from '@nestjs/testing';
import { HttpService } from '@nestjs/axios';
import { ServiceUnavailableException } from '@nestjs/common';
import { SwapiService } from './swapi.service';
import { MoviesService } from '../movies/movies.service';
import { of, throwError } from 'rxjs';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Movie } from '../movies/entities/movie.entity';

const makeSwapiFilm = (episodeId: number, title: string) => ({
  properties: {
    episode_id: episodeId,
    title,
    opening_crawl: 'A long time ago...',
    director: 'George Lucas',
    producer: 'Gary Kurtz',
    release_date: '1977-05-25',
    characters: [],
    planets: [],
    starships: [],
  },
});

const mockSwapiResponse = {
  data: { result: [makeSwapiFilm(4, 'A New Hope')] },
};

const mockEntityManager = {
  save: jest.fn().mockResolvedValue([]),
};

const mockRepository = {
  find: jest.fn(),
  create: jest.fn(),
};

const mockDataSource = {
  transaction: jest
    .fn()
    .mockImplementation((fn: (em: typeof mockEntityManager) => Promise<void>) =>
      fn(mockEntityManager),
    ),
};

const mockMoviesService = {
  findAll: jest.fn(),
  create: jest.fn(),
};

const mockHttpService = {
  get: jest.fn(),
};

describe('SwapiService', () => {
  let service: SwapiService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SwapiService,
        { provide: HttpService, useValue: mockHttpService },
        { provide: MoviesService, useValue: mockMoviesService },
        { provide: getRepositoryToken(Movie), useValue: mockRepository },
        { provide: DataSource, useValue: mockDataSource },
      ],
    }).compile();

    service = module.get<SwapiService>(SwapiService);
  });

  afterEach(() => jest.clearAllMocks());

  describe('syncMovies', () => {
    it('should sync new movies from SWAPI', async () => {
      mockHttpService.get.mockReturnValue(of(mockSwapiResponse));
      mockRepository.find.mockResolvedValue([]);
      mockRepository.create.mockImplementation((data: Partial<Movie>) => ({
        episodeId: data.episodeId,
      }));

      const result = await service.syncMovies();

      expect(mockEntityManager.save).toHaveBeenCalledTimes(1);
      expect(result).toEqual({ synced: 1, skipped: 0, syncedEpisodes: [4] });
    });

    it('should skip movies that already exist', async () => {
      mockHttpService.get.mockReturnValue(of(mockSwapiResponse));
      mockRepository.find.mockResolvedValue([{ episodeId: 4 }]);

      const result = await service.syncMovies();

      expect(mockDataSource.transaction).not.toHaveBeenCalled();
      expect(result).toEqual({ synced: 0, skipped: 1, syncedEpisodes: [] });
    });

    it('should return synced: 0 skipped: 0 when SWAPI returns empty list', async () => {
      mockHttpService.get.mockReturnValue(of({ data: { result: [] } }));
      mockRepository.find.mockResolvedValue([]);

      const result = await service.syncMovies();

      expect(mockDataSource.transaction).not.toHaveBeenCalled();
      expect(result).toEqual({ synced: 0, skipped: 0, syncedEpisodes: [] });
    });

    it('should throw ServiceUnavailableException when HTTP call to SWAPI fails', async () => {
      mockHttpService.get.mockReturnValue(
        throwError(() => new Error('Network error')),
      );

      await expect(service.syncMovies()).rejects.toThrow(
        ServiceUnavailableException,
      );
      expect(mockDataSource.transaction).not.toHaveBeenCalled();
    });

    it('should sync and skip correctly with multiple films', async () => {
      mockHttpService.get.mockReturnValue(
        of({
          data: {
            result: [
              makeSwapiFilm(4, 'A New Hope'),
              makeSwapiFilm(5, 'The Empire Strikes Back'),
              makeSwapiFilm(6, 'Return of the Jedi'),
            ],
          },
        }),
      );
      mockRepository.find.mockResolvedValue([{ episodeId: 4 }]);
      mockRepository.create.mockImplementation((data: Partial<Movie>) => ({
        episodeId: data.episodeId,
      }));

      const result = await service.syncMovies();

      expect(mockEntityManager.save).toHaveBeenCalledTimes(1);
      expect(result).toEqual({ synced: 2, skipped: 1, syncedEpisodes: [5, 6] });
    });
  });
});
