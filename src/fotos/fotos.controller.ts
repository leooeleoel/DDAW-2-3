import { Body, Controller, Get, Param, ParseIntPipe, Query, Post, Patch, Delete, HttpCode, HttpStatus, Inject } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UpdateFotoDto } from './dto/update-foto.dto.js';
import { CreateFotoDto } from './dto/create-foto.dto.js';
import { QueryFotosDto } from './dto/query-fotos.dto.js';
import { FotosService } from './fotos.service.js';
import { Public, Roles, UsuarioActual, type UsuarioAutenticado } from '../auth/decorators.js';
import { Rol } from '../usuarios/entities/usuario.entity.js';

@ApiTags('fotos')
@Controller('fotos')
export class FotosController {
  constructor(
    @Inject(FotosService)
    private readonly fotosService: FotosService,
  ) {}

  // Consultar fotos: acceso público
  @Public()
  @Get()
  findAll(@Query() filtro: QueryFotosDto) {
    return this.fotosService.findAll(filtro);
  }

  // Buscar una foto: acceso público
  @Public()
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.fotosService.findOne(id);
  }

  // Crear una foto: requiere sesión
  @ApiBearerAuth()
  @Post()
  create(
    @Body() datos: CreateFotoDto,
    @UsuarioActual() usuario: UsuarioAutenticado,
  ) {
    return this.fotosService.create(datos, usuario);
  }

  // Actualizar una foto: requiere sesión
  @ApiBearerAuth()
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() datos: UpdateFotoDto,
    @UsuarioActual() usuario: UsuarioAutenticado,
  ) {
    return this.fotosService.update(id, datos, usuario);
  }

  // Eliminar una foto: solo administradores
  @ApiBearerAuth()
  @Roles(Rol.ADMIN)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.fotosService.remove(id);
  }
}
