import type { QueryRunner } from 'typeorm';
import { describe, expect, it, vi } from 'vitest';
import { AddFotoAutor1796330000000 } from '../../src/database/migrations/add-foto-autor.js';

describe('AddFotoAutor migration', () => {
  it('does not silently mark itself applied when the photos table is missing', async () => {
    const queryRunner = {
      getTable: vi.fn().mockResolvedValue(null),
      query: vi.fn(),
      addColumn: vi.fn(),
    };

    await expect(
      new AddFotoAutor1796330000000().up(queryRunner as unknown as QueryRunner),
    ).rejects.toThrow('no existe la tabla fotos');

    expect(queryRunner.query).not.toHaveBeenCalled();
    expect(queryRunner.addColumn).not.toHaveBeenCalled();
  });

  it('does not alter the schema when the legacy admin account is missing', async () => {
    const fotosTable = { findColumnByName: vi.fn() };
    const queryRunner = {
      getTable: vi
        .fn()
        .mockResolvedValueOnce(fotosTable)
        .mockResolvedValueOnce({}),
      query: vi.fn().mockResolvedValue([]),
      addColumn: vi.fn(),
    };

    await expect(
      new AddFotoAutor1796330000000().up(queryRunner as unknown as QueryRunner),
    ).rejects.toThrow('admin@album.com');

    expect(queryRunner.addColumn).not.toHaveBeenCalled();
    expect(queryRunner.query).toHaveBeenCalledOnce();
  });
});
