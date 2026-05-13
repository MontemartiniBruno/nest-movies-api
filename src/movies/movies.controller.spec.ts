import { Test, TestingModule } from '@nestjs/testing';
import { MoviesController } from './movies.controller';
import { MoviesService } from './movies.service';
import { SwapiService } from '../swapi/swapi.service';

const mockMovie = {
  id: 'uuid-1',
  episodeId: 4,
  title: 'A New Hope',
  openingCrawl: 'It is a period of civil war...',
  director: 'George Lucas',
  producer: 'Gary Kurtz',
  releaseDate: '1977-05-25',
  characters: [],
  planets: [],
  starships: [],
  syncedFromSwapi: false,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockMoviesService = {
  findAll: jest.fn(),
  findOne: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
};

const mockSwapiService = {
  syncMovies: jest.fn(),
};

describe('MoviesController', () => {
  let controller: MoviesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MoviesController],
      providers: [
        { provide: MoviesService, useValue: mockMoviesService },
        { provide: SwapiService, useValue: mockSwapiService },
      ],
    }).compile();

    controller = module.get<MoviesController>(MoviesController);
  });

  afterEach(() => jest.clearAllMocks());

  describe('findAll', () => {
    it('should return paginated movies', async () => {
      mockMoviesService.findAll.mockResolvedValue({
        data: [mockMovie],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      });

      const result = await controller.findAll({ page: 1, limit: 10 });

      expect(result).toEqual({
        data: [mockMovie],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      });
    });
  });

  describe('findOne', () => {
    it('should return a movie by id', async () => {
      mockMoviesService.findOne.mockResolvedValue(mockMovie);

      const result = await controller.findOne('uuid-1');

      expect(result).toEqual(mockMovie);
    });
  });

  describe('create', () => {
    it('should create a movie', async () => {
      mockMoviesService.create.mockResolvedValue(mockMovie);

      const result = await controller.create({
        episodeId: 4,
        title: 'A New Hope',
        openingCrawl: 'It is a period of civil war...',
        director: 'George Lucas',
        producer: 'Gary Kurtz',
        releaseDate: '1977-05-25',
      });

      expect(result).toEqual(mockMovie);
    });
  });

  describe('update', () => {
    it('should update a movie', async () => {
      const updated = { ...mockMovie, title: 'Updated' };
      mockMoviesService.update.mockResolvedValue(updated);

      const result = await controller.update('uuid-1', { title: 'Updated' });

      expect(result.title).toBe('Updated');
    });
  });

  describe('remove', () => {
    it('should remove a movie', async () => {
      mockMoviesService.remove.mockResolvedValue(undefined);

      await expect(controller.remove('uuid-1')).resolves.not.toThrow();
    });
  });

  describe('syncMovies', () => {
    it('should sync movies from SWAPI', async () => {
      const syncResult = {
        synced: 6,
        skipped: 0,
        syncedEpisodes: [1, 2, 3, 4, 5, 6],
      };
      mockSwapiService.syncMovies.mockResolvedValue(syncResult);

      const result = await controller.syncMovies();

      expect(result).toEqual(syncResult);
    });
  });
});
