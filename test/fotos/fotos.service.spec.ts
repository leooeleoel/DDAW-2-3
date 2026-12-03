import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
  ValidationPipe,
} from '@nestjs/common';
import type { Repository } from 'typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Rol } from '../../src/usuarios/entities/usuario.entity.js';
import type { UsuarioAutenticado } from '../../src/auth/decorators.js';
import { CreateFotoDto } from '../../src/fotos/dto/create-foto.dto.js';
import { UpdateFotoDto } from '../../src/fotos/dto/update-foto.dto.js';
import { Foto } from '../../src/fotos/entities/foto.entity.js';
import { Etiqueta } from '../../src/fotos/entities/etiqueta.entity.js';
import { FotosService } from '../../src/fotos/fotos.service.js';

describe('FotosService ownership', () => {
  const fotoRepository = {
    create: vi.fn((foto: object) => foto),
    findOne: vi.fn(),
    save: vi.fn(),
  };
  const etiquetasRepository = {
    create: vi.fn((etiqueta: object) => etiqueta),
    findBy: vi.fn(),
    save: vi.fn(),
  };
  const service = new FotosService(
    fotoRepository as unknown as Repository<Foto>,
    etiquetasRepository as unknown as Repository<Etiqueta>,
  );
  const ana: UsuarioAutenticado = {
    sub: 1,
    email: 'ana@example.com',
    role: Rol.USUARIO,
  };
  const fotoAna = {
    id: 12,
    titulo: 'Foto de Ana',
    autor: { id: ana.sub },
  } as Foto;

  beforeEach(() => {
    vi.clearAllMocks();
    etiquetasRepository.findBy.mockResolvedValue([]);
    etiquetasRepository.save.mockResolvedValue([]);
    fotoRepository.save.mockImplementation(async (foto: object) => ({
      ...foto,
      id: 12,
    }));
    fotoRepository.findOne.mockResolvedValue(fotoAna);
  });

  it('uses the authenticated author even if the body contains another author', async () => {
    await service.create(
      {
        titulo: 'Foto de Ana',
        calificacion: 4,
        ruta: 'https://example.com/foto.jpg',
        autor: { id: 99 },
      } as CreateFotoDto,
      ana,
    );

    expect(fotoRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({ autor: { id: ana.sub } }),
    );
  });

  it('allows the author to edit their photo', async () => {
    fotoRepository.findOne
      .mockResolvedValueOnce(fotoAna)
      .mockResolvedValueOnce(fotoAna);

    await service.update(12, { titulo: 'Actualizada por Ana' }, ana);

    expect(fotoRepository.save).toHaveBeenCalledOnce();
    expect(fotoAna.titulo).toBe('Actualizada por Ana');
  });

  it('rejects edits from another regular user', async () => {
    await expect(
      service.update(
        12,
        { titulo: 'Cambio no autorizado' },
        { sub: 2, email: 'otro@example.com', role: Rol.USUARIO },
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(fotoRepository.save).not.toHaveBeenCalled();
  });

  it('allows an administrator to edit another user’s photo', async () => {
    fotoRepository.findOne
      .mockResolvedValueOnce(fotoAna)
      .mockResolvedValueOnce(fotoAna);

    await service.update(
      12,
      { titulo: 'Actualizada por admin' },
      { sub: 3, email: 'admin@album.com', role: Rol.ADMIN },
    );

    expect(fotoRepository.save).toHaveBeenCalledOnce();
  });

  it('keeps the not-found response for a missing photo', async () => {
    fotoRepository.findOne.mockResolvedValueOnce(null);

    await expect(
      service.update(404, { titulo: 'No existe' }, ana),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(fotoRepository.save).not.toHaveBeenCalled();
  });

  it('rejects an author field in PATCH input', async () => {
    const pipe = new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
    });

    await expect(
      pipe.transform(
        { autor: { id: 2 } },
        { type: 'body', metatype: UpdateFotoDto },
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
