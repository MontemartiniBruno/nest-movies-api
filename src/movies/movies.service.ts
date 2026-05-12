import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Movie } from './entities/movie.entity';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';
import { MovieQueryDto } from './dto/movie-query.dto';

export interface PaginatedMovies {
  data: Movie[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

@Injectable()
export class MoviesService {
  constructor(
    @InjectRepository(Movie)
    private readonly movieRepository: Repository<Movie>,
  ) {}

  async findAll(query: MovieQueryDto): Promise<PaginatedMovies> {
    const { page = 1, limit = 10, director } = query;

    const where = director ? { director } : {};

    const [data, total] = await this.movieRepository.findAndCount({
      where,
      skip: (page - 1) * limit,
      take: limit,
      order: { episodeId: 'ASC' },
    });

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string): Promise<Movie> {
    const movie = await this.movieRepository.findOne({ where: { id } });

    if (!movie) {
      throw new NotFoundException(`Movie with id ${id} not found`);
    }

    return movie;
  }

  async create(dto: CreateMovieDto): Promise<Movie> {
    const existing = await this.movieRepository.findOne({
      where: { episodeId: dto.episodeId },
    });

    if (existing) {
      throw new ConflictException(
        `Movie with episodeId ${dto.episodeId} already exists`,
      );
    }

    const movie = this.movieRepository.create(dto);
    return this.movieRepository.save(movie);
  }

  async update(id: string, dto: UpdateMovieDto): Promise<Movie> {
    const movie = await this.findOne(id);
    const updated = this.movieRepository.merge(movie, dto);
    return this.movieRepository.save(updated);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.movieRepository.delete(id);
  }
}