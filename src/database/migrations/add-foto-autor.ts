
import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableForeignKey,
} from 'typeorm';

export class AddFotoAutor1796330000000 implements MigrationInterface {
  name = 'AddFotoAutor1796330000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    const fotosTable = await queryRunner.getTable('fotos');

    // Si todavía no existe el esquema, no hay nada que modificar.
    // InitialSchema creará posteriormente autor_id y su relación.
    if (!fotosTable) {
      return;
    }

    const usuariosTable = await queryRunner.getTable('usuarios');

    if (!usuariosTable) {
      throw new Error('No existe la tabla usuarios.');
    }

    if (!fotosTable.findColumnByName('autor_id')) {
      await queryRunner.addColumn(
        'fotos',
        new TableColumn({
          name: 'autor_id',
          type: 'integer',
          isNullable: true,
        }),
      );
    }

    const tablaActualizada = await queryRunner.getTable('fotos');
    const columnaAutor = tablaActualizada?.findColumnByName('autor_id');

    if (!tablaActualizada || !columnaAutor) {
      throw new Error('No se pudo crear la columna fotos.autor_id.');
    }

    const pendientes: Array<{ total: string }> =
      await queryRunner.query(
        'SELECT COUNT(*) AS total FROM "fotos" WHERE "autor_id" IS NULL',
      );

    if (Number(pendientes[0].total) > 0) {
      const administradores: Array<{ id: number }> =
        await queryRunner.query(
          'SELECT "id" FROM "usuarios" WHERE "email" = $1 LIMIT 1',
          ['admin@album.com'],
        );

      const administrador = administradores[0];

      if (!administrador) {
        throw new Error(
          'Crea primero el usuario admin@album.com para asignar las fotos existentes.',
        );
      }

      await queryRunner.query(
        'UPDATE "fotos" SET "autor_id" = $1 WHERE "autor_id" IS NULL',
        [administrador.id],
      );
    }

    const clavesAutor = tablaActualizada.foreignKeys.filter(
      (foreignKey) => foreignKey.columnNames.includes('autor_id'),
    );

    if (
      clavesAutor.some(
        (foreignKey) =>
          foreignKey.referencedTableName !== 'usuarios' ||
          foreignKey.referencedColumnNames.length !== 1 ||
          foreignKey.referencedColumnNames[0] !== 'id',
      )
    ) {
      throw new Error(
        'Existe una clave foránea autor_id incompatible.',
      );
    }

    if (clavesAutor.length === 0) {
      await queryRunner.createForeignKey(
        'fotos',
        new TableForeignKey({
          columnNames: ['autor_id'],
          referencedTableName: 'usuarios',
          referencedColumnNames: ['id'],
          onDelete: 'RESTRICT',
        }),
      );
    }

    if (columnaAutor.isNullable) {
      await queryRunner.query(
        'ALTER TABLE "fotos" ALTER COLUMN "autor_id" SET NOT NULL',
      );
    }
  }

  async down(): Promise<void> {
    throw new Error(
      'Esta migración no se revierte automáticamente para conservar la autoría de las fotos.',
    );
  }
}
