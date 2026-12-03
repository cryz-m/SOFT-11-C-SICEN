import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';

import { Roles } from '../../common/decorators/roles.decorator';
import { UsuarioActual } from '../../common/decorators/usuario-actual.decorator';
import { CentrosService } from '../centros/centros.service';
import { UsuariosService } from '../usuarios/usuarios.service';
import { RespuestasService } from './respuestas.service';

type UsuarioSesion = {
  _id: { toString(): string };
  nombre: string;
  centro_id?: { toString(): string };
};

function normalizar(valor: string | null | undefined) {
  return String(valor ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

@Roles('COLABORADOR_SEGUIMIENTO')
@Controller('colaborador/formularios-remitidos')
export class ColaboradorFormulariosController {
  constructor(
    private readonly respuestasService: RespuestasService,
    private readonly centrosService: CentrosService,
    private readonly usuariosService: UsuariosService,
  ) {}

  @Get()
  async obtenerTodas(
    @UsuarioActual() usuario: UsuarioSesion,
    @Query('estado') estado?: string,
  ) {
    const acceso = await this.centrosPermitidos(usuario);

    if (!acceso) {
      return this.respuestasService.obtenerTodas(estado);
    }

    return this.respuestasService.obtenerTodas(estado, acceso.nombres);
  }

  @Get(':id/estado')
  async estado(
    @Param('id') id: string,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    const respuesta = await this.respuestaPermitida(id, usuario);
    return { id: respuesta.id, estado: respuesta.estado };
  }

  @Get(':id')
  async obtenerUna(
    @Param('id') id: string,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    return this.respuestaPermitida(id, usuario);
  }

  @Post(':id/aceptar')
  async aceptar(
    @Param('id') id: string,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    await this.respuestaPermitida(id, usuario);
    return this.respuestasService.revisar(id, 'ACEPTADO', usuario);
  }

  @Post(':id/devolver')
  async devolver(
    @Param('id') id: string,
    @UsuarioActual() usuario: UsuarioSesion,
    @Body()
    cuerpo: { observacion?: string; pregunta_id?: string } = {},
  ) {
    await this.respuestaPermitida(id, usuario);
    return this.respuestasService.revisar(
      id,
      'SUBSANAR',
      usuario,
      cuerpo.observacion ?? '',
      cuerpo.pregunta_id ?? 'general',
    );
  }

  private async centrosPermitidos(usuario: UsuarioSesion) {
    const permitidos = await this.usuariosService.getCentrosPermitidos(
      usuario._id.toString(),
    );

    if (permitidos === null) {
      return null;
    }

    const centros = await this.centrosService.findAll({});
    const ids = new Set(permitidos.map(String));
    const nombres = centros
      .filter((centro) => ids.has(String(centro._id)))
      .map((centro) => centro.nombre);

    return {
      nombres,
      normalizados: new Set(nombres.map(normalizar)),
    };
  }

  private async respuestaPermitida(id: string, usuario: UsuarioSesion) {
    const respuesta = await this.respuestasService.obtenerUna(id);
    const acceso = await this.centrosPermitidos(usuario);

    if (
      !acceso ||
      !acceso.normalizados.has(normalizar(respuesta.centroEducativo))
    ) {
      throw new ForbiddenException(
        'El formulario no pertenece a sus circuitos',
      );
    }

    return respuesta;
  }
}

@Roles('ENCARGADO')
@Controller('encargado/respuestas')
export class EncargadoRespuestasController {
  constructor(
    private readonly respuestasService: RespuestasService,
    private readonly centrosService: CentrosService,
  ) {}

  @Get()
  async listar(@UsuarioActual() usuario: UsuarioSesion) {
    if (!usuario.centro_id) {
      return [];
    }

    const centro = await this.centrosService.findOne(
      usuario.centro_id.toString(),
    );

    return this.respuestasService.obtenerTodas(undefined, [centro.nombre]);
  }

  @Get(':id/completitud')
  async completitud(
    @Param('id') id: string,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    await this.respuestaPermitida(id, usuario);
    return this.respuestasService.completitud(id);
  }

  @Get(':id/estado')
  async estado(
    @Param('id') id: string,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    const respuesta = await this.respuestaPermitida(id, usuario);
    return { id: respuesta.id, estado: respuesta.estado };
  }

  @Get(':id/observaciones')
  async observaciones(
    @Param('id') id: string,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    await this.respuestaPermitida(id, usuario);
    return this.respuestasService.obtenerObservaciones(id);
  }

  @Get(':id/versiones/:numero')
  async version(
    @Param('id') id: string,
    @Param('numero') numero: string,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    await this.respuestaPermitida(id, usuario);
    return this.respuestasService.obtenerVersion(id, Number(numero));
  }

  @Get(':id/versiones')
  async versiones(
    @Param('id') id: string,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    await this.respuestaPermitida(id, usuario);
    return this.respuestasService.obtenerVersiones(id);
  }

  @Get(':id')
  async obtenerUna(
    @Param('id') id: string,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    return this.respuestaPermitida(id, usuario);
  }

  @Patch(':id')
  async actualizar(
    @Param('id') id: string,
    @Body() cuerpo: Record<string, any>,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    await this.respuestaPermitida(id, usuario);
    return this.respuestasService.actualizar(id, cuerpo, usuario);
  }

  @Post(':id/enviar')
  async enviar(
    @Param('id') id: string,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    await this.respuestaPermitida(id, usuario);
    return this.respuestasService.enviar(id, usuario);
  }

  @Post(':id/reenviar')
  async reenviar(
    @Param('id') id: string,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    await this.respuestaPermitida(id, usuario);
    return this.respuestasService.reenviar(id, usuario);
  }

  private async respuestaPermitida(id: string, usuario: UsuarioSesion) {
    const respuesta = await this.respuestasService.obtenerUna(id);

    if (!usuario.centro_id) {
      throw new ForbiddenException('El usuario no tiene centro asignado');
    }

    const centro = await this.centrosService.findOne(
      usuario.centro_id.toString(),
    );

    if (normalizar(respuesta.centroEducativo) !== normalizar(centro.nombre)) {
      throw new ForbiddenException(
        'El formulario no pertenece a su centro',
      );
    }

    return respuesta;
  }
}
