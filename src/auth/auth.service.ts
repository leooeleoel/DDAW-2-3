import { Injectable, UnauthorizedException } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { UsuariosService } from '../usuarios/usuarios.service.js';
import { JwtService } from '@nestjs/jwt';

type RegistroDto = { nombre: string; email: string; password: string };
type LoginDto = { email: string; password: string };

@Injectable()
export class AuthService {
    constructor(
        private readonly usuariosService: UsuariosService,
        private readonly jwtService: JwtService,
    ) {}

    async registro({ nombre, email, password }: RegistroDto) {
        const hash = await bcrypt.hash(password, 10);
        return this.usuariosService.create({ nombre, email, password: hash });
    }

    async login({ email, password }: LoginDto) {
        const usuario = await this.usuariosService.findByEmailConPassword(email);
        const valido = usuario && (await bcrypt.compare(password, usuario.password));
        if (!valido) throw new UnauthorizedException('Credenciales incorrectas');
        
        const payload = { sub: usuario.id, email: usuario.email, role: usuario.role };
        return { access_token: await this.jwtService.signAsync(payload) };
    }
}