import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

export enum Rol {
  ADMIN = 'admin',
  USUARIO = 'usuario',
}

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn()
  id: number;

    @Column({ length: 80 })
    nombre: string;

    @Column({ unique: true })
    email: string;

    @Column({ select: false }) // oculto
    password: string;

    @Column({ type: 'enum', enum: Rol, 
            default: Rol.USUARIO })
    role: Rol;

    @CreateDateColumn()
    creadoEn: Date;
}