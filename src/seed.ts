
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { AppModule } from './app.module.js';
import { Foto } from './fotos/entities/foto.entity.js';
import { Album } from './albumes/album.entity.js';
import { Etiqueta } from './fotos/entities/etiqueta.entity.js';
import bcrypt from 'bcryptjs';
import { Usuario, Rol } from './usuarios/entities/usuario.entity.js';

const app = await NestFactory.createApplicationContext(AppModule);

try {
  const ds = app.get(DataSource);

  const usuariosRepo = ds.getRepository(Usuario);
  const albumesRepo = ds.getRepository(Album);
  const etiquetasRepo = ds.getRepository(Etiqueta);
  const fotosRepo = ds.getRepository(Foto);

  // Crear administrador si no existe
  let adminExistente = await usuariosRepo.findOneBy({
    email: 'admin@album.com',
  });

  if (!adminExistente) {
    const passwordAdmin =
      process.env.ADMIN_PASSWORD ??
      (process.env.NODE_ENV === 'production' ? undefined : 'Admin12345');

    if (!passwordAdmin) {
      throw new Error(
        'Debes configurar ADMIN_PASSWORD para crear el administrador.',
      );
    }

    const passwordHash = await bcrypt.hash(passwordAdmin, 10);

    adminExistente = await usuariosRepo.save({
      nombre: 'Administrador',
      email: 'admin@album.com',
      password: passwordHash,
      role: Rol.ADMIN,
    });

    console.log('Administrador creado correctamente');
  } else {
    console.log('El administrador ya existe');
  }

  // Crear álbumes sin duplicarlos
  const nombresAlbumes = ['Viajes', 'Guayaquil', 'Naturaleza'];
  const albumes: Album[] = [];

  for (const nombre of nombresAlbumes) {
    let album = await albumesRepo.findOneBy({ nombre });

    if (!album) {
      album = await albumesRepo.save({ nombre });
      console.log(`Álbum creado: ${nombre}`);
    }

    albumes.push(album);
  }

  // Crear etiquetas sin duplicarlas
  const nombresEtiquetas = [
    'playa',
    'ciudad',
    'noche',
    'cielo',
    'montaña',
    'río',
  ];

  const etiquetas: Etiqueta[] = [];

  for (const nombre of nombresEtiquetas) {
    let etiqueta = await etiquetasRepo.findOneBy({ nombre });

    if (!etiqueta) {
      etiqueta = await etiquetasRepo.save({ nombre });
      console.log(`Etiqueta creada: ${nombre}`);
    }

    etiquetas.push(etiqueta);
  }

  // Seleccionar elementos aleatorios
  const azar = <T>(lista: T[]): T =>
    lista[Math.floor(Math.random() * lista.length)];

  // Crear fotografías únicamente si no existen
  for (let i = 1; i <= 20; i++) {
    const titulo = `Foto ${i}`;

    const fotoExistente = await fotosRepo.findOneBy({ titulo });

    if (fotoExistente) {
      console.log(`La fotografía "${titulo}" ya existe`);
      continue;
    }

    await fotosRepo.save({
      titulo,
      calificacion: Math.round(Math.random() * 50) / 10,
      ruta: `https://picsum.photos/id/${i * 10}/600/400`,
      album: azar(albumes),
      etiquetas: [...new Set([azar(etiquetas), azar(etiquetas)])],
      autor: adminExistente,
    });

    console.log(`Fotografía creada: ${titulo}`);
  }

  console.log('Seed finalizado correctamente');
} finally {
  await app.close();
}
