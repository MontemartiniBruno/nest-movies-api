import { Test, TestingModule } from '@nestjs/testing';
import {
  INestApplication,
  ValidationPipe,
  VersioningType,
} from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { AllExceptionsFilter } from '../src/common/filters/http-exception.filter';
import { ResponseInterceptor } from '../src/common/interceptors/response.interceptor';
import { DataSource } from 'typeorm';

describe('Star Wars API (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let adminToken: string;
  let userToken: string;
  let createdMovieId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new AllExceptionsFilter());
    app.useGlobalInterceptors(new ResponseInterceptor());

    await app.init();

    dataSource = moduleFixture.get(DataSource);

    await dataSource.synchronize(true);
  });

  afterAll(async () => {
    await dataSource.query('DELETE FROM movies');
    await dataSource.query('DELETE FROM users');
    await app.close();
  });

  // ─── AUTH ───────────────────────────────────────────────────────────────────

  describe('Auth', () => {
    it('POST /api/v1/auth/register — registra admin exitosamente', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({
          email: 'admin@test.com',
          password: 'password123',
          role: 'admin',
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe('admin@test.com');
      expect(res.body.data.password).toBeUndefined();
    });

    it('POST /api/v1/auth/register — registra user exitosamente', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({ email: 'user@test.com', password: 'password123' })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe('user@test.com');
    });

    it('POST /api/v1/auth/register — falla con email duplicado', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({ email: 'admin@test.com', password: 'password123' })
        .expect(409);

      expect(res.body.success).toBe(false);
    });

    it('POST /api/v1/auth/login — retorna JWT con credenciales válidas (admin)', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ email: 'admin@test.com', password: 'password123' })
        .expect(201);

      expect(res.body.data.accessToken).toBeDefined();
      adminToken = res.body.data.accessToken;
    });

    it('POST /api/v1/auth/login — retorna JWT con credenciales válidas (user)', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ email: 'user@test.com', password: 'password123' })
        .expect(201);

      expect(res.body.data.accessToken).toBeDefined();
      userToken = res.body.data.accessToken;
    });

    it('POST /api/v1/auth/login — falla con credenciales inválidas', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ email: 'admin@test.com', password: 'wrongpassword' })
        .expect(401);

      expect(res.body.success).toBe(false);
    });
  });

  // ─── MOVIES AUTORIZACIÓN ────────────────────────────────────────────────────

  describe('Movies — autorización', () => {
    it('GET /api/v1/movies/:id — sin token retorna 401', async () => {
      await request(app.getHttpServer()).get('/api/v1/movies/:id').expect(401);
    });

    it('GET /api/v1/movies — con token válido retorna 200', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/v1/movies')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
    });

    it('POST /api/v1/movies — USER no puede crear películas (403)', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/movies')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          episodeId: 4,
          title: 'A New Hope',
          openingCrawl: 'It is a period of civil war...',
          director: 'George Lucas',
          producer: 'Gary Kurtz',
          releaseDate: '1977-05-25',
        })
        .expect(403);
    });

    it('POST /api/v1/movies/sync — USER no puede sincronizar (403)', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/movies/sync')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);
    });
  });

  // ─── MOVIES CRUD ────────────────────────────────────────────────────────────

  describe('Movies — CRUD', () => {
    it('POST /api/v1/movies — ADMIN crea película exitosamente', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/movies')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          episodeId: 4,
          title: 'A New Hope',
          openingCrawl: 'It is a period of civil war...',
          director: 'George Lucas',
          producer: 'Gary Kurtz',
          releaseDate: '1977-05-25',
        })
        .expect(201);

      expect(res.body.data.title).toBe('A New Hope');
      createdMovieId = res.body.data.id;
    });

    it('POST /api/v1/movies — episodeId duplicado retorna 409', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/movies')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          episodeId: 4,
          title: 'A New Hope (duplicado)',
          openingCrawl: 'It is a period of civil war...',
          director: 'George Lucas',
          producer: 'Gary Kurtz',
          releaseDate: '1977-05-25',
        })
        .expect(409);

      expect(res.body.success).toBe(false);
    });

    it('GET /api/v1/movies — retorna listado paginado con metadata correcta', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/v1/movies?page=1&limit=10')
        .expect(200);

      expect(res.body.data.data).toBeInstanceOf(Array);
      expect(res.body.data.meta).toMatchObject({
        page: 1,
        limit: 10,
        total: expect.any(Number),
        totalPages: expect.any(Number),
      });
    });

    it('GET /api/v1/movies/:id — USER puede ver detalle', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/v1/movies/${createdMovieId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(res.body.data.title).toBe('A New Hope');
    });

    it('PATCH /api/v1/movies/:id — USER no puede actualizar (403)', async () => {
      await request(app.getHttpServer())
        .patch(`/api/v1/movies/${createdMovieId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'Intento de edición' })
        .expect(403);
    });

    it('DELETE /api/v1/movies/:id — USER no puede eliminar (403)', async () => {
      await request(app.getHttpServer())
        .delete(`/api/v1/movies/${createdMovieId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);
    });

    it('PATCH /api/v1/movies/:id — ADMIN puede actualizar', async () => {
      const res = await request(app.getHttpServer())
        .patch(`/api/v1/movies/${createdMovieId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ title: 'A New Hope — Updated' })
        .expect(200);

      expect(res.body.data.title).toBe('A New Hope — Updated');
    });

    it('DELETE /api/v1/movies/:id — ADMIN puede eliminar', async () => {
      await request(app.getHttpServer())
        .delete(`/api/v1/movies/${createdMovieId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
    });

    it('GET /api/v1/movies/:id — después de delete retorna 404', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/v1/movies/${createdMovieId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });
});
