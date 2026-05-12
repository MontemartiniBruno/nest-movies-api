import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { MoviesService } from './movies.service';
import { Movie } from './entities/movie.entity';

const mockMovie: Movie = {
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

const mockRepository = {
  findOne: jest.fn(),
  findAndCount: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  merge: jest.fn(),
  delete: jest.fn(),
};

describe('MoviesService', () => {
  let service: MoviesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MoviesService,
        {
          provide: getRepositoryToken(Movie),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<MoviesService>(MoviesService);
  });

  afterEach(() => jest.clearAllMocks());

  describe('findAll', () => {
    it('should return paginated movies', async () => {
      mockRepository.findAndCount.mockResolvedValue([[mockMovie], 1]);

      const result = await service.findAll({ page: 1, limit: 10 });

      expect(result).toEqual({
        data: [mockMovie],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      });
    });
  });

  describe('findOne', () => {
    it('should return a movie by id', async () => {
      mockRepository.findOne.mockResolvedValue(mockMovie);

      const result = await service.findOne('uuid-1');

      expect(result).toEqual(mockMovie);
    });

    it('should throw NotFoundException if movie not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('uuid-999')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('create', () => {
    it('should create a movie successfully', async () => {
      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(mockMovie);
      mockRepository.save.mockResolvedValue(mockMovie);

      const result = await service.create({
        episodeId: 4,
        title: 'A New Hope',
        openingCrawl: 'It is a period of civil war...',
        director: 'George Lucas',
        producer: 'Gary Kurtz',
        releaseDate: '1977-05-25',
      });

      expect(result).toEqual(mockMovie);
    });

    it('should throw ConflictException if episodeId already exists', async () => {
      mockRepository.findOne.mockResolvedValue(mockMovie);

      await expect(
        service.create({
          episodeId: 4,
          title: 'A New Hope',
          openingCrawl: 'It is a period of civil war...',
          director: 'George Lucas',
          producer: 'Gary Kurtz',
          releaseDate: '1977-05-25',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('update', () => {
    it('should update a movie successfully', async () => {
      const updated = { ...mockMovie, title: 'Updated Title' };
      mockRepository.findOne.mockResolvedValue(mockMovie);
      mockRepository.merge.mockReturnValue(updated);
      mockRepository.save.mockResolvedValue(updated);

      const result = await service.update('uuid-1', { title: 'Updated Title' });

      expect(result.title).toBe('Updated Title');
    });

    it('should throw NotFoundException if movie not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(
        service.update('uuid-999', { title: 'Updated' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete a movie successfully', async () => {
      mockRepository.findOne.mockResolvedValue(mockMovie);
      mockRepository.delete.mockResolvedValue({ affected: 1 });

      await expect(service.remove('uuid-1')).resolves.not.toThrow();
    });

    it('should throw NotFoundException if movie not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.remove('uuid-999')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});