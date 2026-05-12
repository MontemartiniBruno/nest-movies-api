import { Test, TestingModule } from '@nestjs/testing';
import { HttpService } from '@nestjs/axios';
import { SwapiService } from './swapi.service';
import { MoviesService } from '../movies/movies.service';
import { of } from 'rxjs';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Movie } from '../movies/entities/movie.entity';

const mockSwapiResponse = {
  data: {
    result: [
      {
        properties: {
          episode_id: 4,
          title: 'A New Hope',
          opening_crawl: 'It is a period of civil war...',
          director: 'George Lucas',
          producer: 'Gary Kurtz',
          release_date: '1977-05-25',
          characters: [],
          planets: [],
          starships: [],
        },
      },
    ],
  },
};

const mockRepository = {
  find: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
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
        { provide: getRepositoryToken(Movie), useValue: mockRepository}
      ],
    }).compile();

    service = module.get<SwapiService>(SwapiService);
  });

  afterEach(() => jest.clearAllMocks());

  describe('syncMovies', () => {
    it('should sync movies from SWAPI and skip existing ones', async () => {
      mockHttpService.get.mockReturnValue(of(mockSwapiResponse));
      mockRepository.find.mockResolvedValue([]);
      mockRepository.create.mockReturnValue({});
      mockRepository.save.mockResolvedValue({});

      const result = await service.syncMovies();

      expect(mockRepository.save).toHaveBeenCalledTimes(1);
      expect(result).toEqual({ synced: 1, skipped: 0 });
    });

    it('should skip movies that already exist', async () => {
      mockHttpService.get.mockReturnValue(of(mockSwapiResponse));
      mockRepository.find.mockResolvedValue([{ episodeId: 4 }]);

      const result = await service.syncMovies();

      expect(mockRepository.save).not.toHaveBeenCalled();
      expect(result).toEqual({ synced: 0, skipped: 1 });
    });
  });
});