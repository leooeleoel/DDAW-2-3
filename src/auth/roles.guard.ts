import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ROLES } from "./decorators.js";
import { Rol } from "../usuarios/entities/usuario.entity.js";

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<Rol[]>(ROLES, [
        context.getHandler(), context.getClass(),
    ]);
    if (!roles) return true; // la ruta no exige rol

    const { usuario } = context.switchToHttp().getRequest();
    if (!roles.includes(usuario?.role)) {
        throw new ForbiddenException('No tienes permiso para esta acción');
    }
    return true;
  }
}