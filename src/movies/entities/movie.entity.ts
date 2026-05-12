import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('movies')
export class Movie {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  episodeId!: number;

  @Column()
  title!: string;

  @Column({ type: 'text' })
  openingCrawl!: string;

  @Column()
  director!: string;

  @Column()
  producer!: string;

  @Column()
  releaseDate!: string;

  @Column({ type: 'simple-array', nullable: true })
  characters!: string[];

  @Column({ type: 'simple-array', nullable: true })
  planets!: string[];

  @Column({ type: 'simple-array', nullable: true })
  starships!: string[];

  @Column({ default: false })
  syncedFromSwapi!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}