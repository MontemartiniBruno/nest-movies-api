import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { MoviesService } from './movies.service';
import { SwapiService } from '../swapi/swapi.service';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';
import { MovieQueryDto } from './dto/movie-query.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../users/entities/user.entity';

@Controller({ path: 'movies', version: '1' })
export class MoviesController {
  constructor(
    private readonly moviesService: MoviesService,
    private readonly swapiService: SwapiService,
  ) {}

  @Get()
  findAll(@Query() query: MovieQueryDto) {
    return this.moviesService.findAll(query);
  }

  @Get(':id')
  @Roles(Role.USER, Role.ADMIN)
  findOne(@Param('id') id: string) {
    return this.moviesService.findOne(id);
  }

  @Post()
  @Roles(Role.ADMIN)
  create(@Body() dto: CreateMovieDto) {
    return this.moviesService.create(dto);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateMovieDto) {
    return this.moviesService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(@Param('id') id: string) {
    return this.moviesService.remove(id);
  }

  @Post('sync')
  @Roles(Role.ADMIN)
  syncMovies() {
    return this.swapiService.syncMovies();
  }
}