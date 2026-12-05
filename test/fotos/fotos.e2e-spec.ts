
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { describe, it, beforeAll, afterAll, expect } from 'vitest';
import request from 'supertest';

import { AppModule } from '../../src/app.module.js';
import { configurarApp } from '../../src/app.setup.js';

describe('API de fotos (e2e)', () => {
  let app: INestApplication;
  let token: string;

  beforeAll(async () => {
    const modulo = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = modulo.createNestApplication();

    configurarApp(app);

    await app.init();

    // Iniciar sesión como administrador
    const res = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'admin@album.com',
        password: 'Admin12345',
      });

    expect(res.status).toBe(200);
    token = res.body.access_token;
  });

  afterAll(async () => {
    await app.close();
  });

  // Una foto inexistente debe devolver 404
  it('GET /api/fotos/999999 → 404', async () => {
    await request(app.getHttpServer())
      .get('/api/fotos/999999')
      .expect(404);
  });

  // No se puede crear una foto sin token
  it('POST /api/fotos sin token → 401', async () => {
    await request(app.getHttpServer())
      .post('/api/fotos')
      .send({})
      .expect(401);
  });

  // Los datos inválidos deben devolver 400
  it('POST /api/fotos con datos inválidos → 400', async () => {
    await request(app.getHttpServer())
      .post('/api/fotos')
      .set('Authorization', `Bearer ${token}`)
      .send({
        titulo: '',
        calificacion: 9,
        ruta: 'no-es-url',
      })
      .expect(400);
  });

  // Listar fotos con paginación
  it('GET /api/fotos?page=1&limit=5 → 200', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/fotos?page=1&limit=5')
      .expect(200);

    expect(res.body).toHaveProperty('data');
    expect(res.body).toHaveProperty('total');
    expect(res.body.page).toBe(1);
    expect(res.body.limit).toBe(5);
    expect(res.body.data.length).toBeLessThanOrEqual(5);
  });

  // Crear y eliminar una foto como administrador
  it('POST y DELETE /api/fotos → 201 y 204', async () => {
    const creada = await request(app.getHttpServer())
      .post('/api/fotos')
      .set('Authorization', `Bearer ${token}`)
      .send({
        titulo: 'Foto de prueba E2E',
        descripcion: 'Foto creada durante las pruebas automatizadas',
        calificacion: 4.5,
        ruta: 'https://example.com/foto-e2e.jpg',
      })
      .expect(201);

    expect(creada.body.id).toBeDefined();

    await request(app.getHttpServer())
      .delete(`/api/fotos/${creada.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204);
  });
});
