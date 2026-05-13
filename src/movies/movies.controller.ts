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
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { MoviesService } from './movies.service';
import { SwapiService } from '../swapi/swapi.service';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';
import { MovieQueryDto } from './dto/movie-query.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { Public } from '../common/decorators/public.decorator';
import { Role } from '../users/entities/user.entity';

@ApiTags('Movies')
@ApiBearerAuth('JWT')
@Controller({ path: 'movies', version: '1' })
export class MoviesController {
  constructor(
    private readonly moviesService: MoviesService,
    private readonly swapiService: SwapiService,
  ) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Obtener listado de películas paginado' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'director', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Listado de películas' })
  findAll(@Query() query: MovieQueryDto) {
    return this.moviesService.findAll(query);
  }

  @Get(':id')
  @Roles(Role.USER, Role.ADMIN)
  @ApiOperation({ summary: 'Obtener detalle de una película — USER/ADMIN' })
  @ApiParam({ name: 'id', description: 'UUID de la película' })
  @ApiResponse({ status: 200, description: 'Detalle de la película' })
  @ApiResponse({ status: 404, description: 'Película no encontrada' })
  @ApiResponse({ status: 401, description: 'No autenticado' })
  findOne(@Param('id') id: string) {
    return this.moviesService.findOne(id);
  }

  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Crear película — solo ADMIN' })
  @ApiResponse({ status: 201, description: 'Película creada' })
  @ApiResponse({ status: 409, description: 'episodeId ya existe' })
  @ApiResponse({ status: 403, description: 'Sin permisos' })
  create(@Body() dto: CreateMovieDto) {
    return this.moviesService.create(dto);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Actualizar película — solo ADMIN' })
  @ApiParam({ name: 'id', description: 'UUID de la película' })
  @ApiResponse({ status: 200, description: 'Película actualizada' })
  @ApiResponse({ status: 404, description: 'Película no encontrada' })
  update(@Param('id') id: string, @Body() dto: UpdateMovieDto) {
    return this.moviesService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Eliminar película — solo ADMIN' })
  @ApiParam({ name: 'id', description: 'UUID de la película' })
  @ApiResponse({ status: 200, description: 'Película eliminada' })
  @ApiResponse({ status: 404, description: 'Película no encontrada' })
  remove(@Param('id') id: string) {
    return this.moviesService.remove(id);
  }

  @Post('sync')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Sincronizar películas desde SWAPI — solo ADMIN' })
  @ApiResponse({ status: 201, description: 'Sincronización completada' })
  syncMovies() {
    return this.swapiService.syncMovies();
  }
}
