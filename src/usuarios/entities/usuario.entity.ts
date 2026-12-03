import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Foto } from '../../fotos/entities/foto.entity.js';

export enum Rol {
  ADMIN = 'admin',
  USUARIO = 'usuario',
}

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ type: 'varchar', length: 80 })
  nombre: string;

  @Column({ type: 'varchar', unique: true })
  email: string;

  @Column({ type: 'varchar', select: false })
  password: string;

  @Column({
    type: 'enum',
    enum: Rol,
    default: Rol.USUARIO,
  })
  role: Rol;

  @CreateDateColumn()
  creadoEn: Date;

  @OneToMany(() => Foto, (foto) => foto.autor)
  fotos: Foto[];
}
