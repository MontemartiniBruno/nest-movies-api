import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateMovieDto {
  @IsNumber()
  episodeId!: number;

  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsNotEmpty()
  openingCrawl!: string;

  @IsString()
  @IsNotEmpty()
  director!: string;

  @IsString()
  @IsNotEmpty()
  producer!: string;

  @IsString()
  @IsNotEmpty()
  releaseDate!: string;

  @IsArray()
  @IsOptional()
  characters?: string[];

  @IsArray()
  @IsOptional()
  planets?: string[];

  @IsArray()
  @IsOptional()
  starships?: string[];

  @IsBoolean()
  @IsOptional()
  syncedFromSwapi?: boolean;
}