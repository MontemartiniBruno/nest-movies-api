import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SwapiService } from './swapi.service';
import { Movie } from '../movies/entities/movie.entity';

@Module({
  imports: [HttpModule, TypeOrmModule.forFeature([Movie])],
  providers: [SwapiService],
  exports: [SwapiService],
})
export class SwapiModule {}