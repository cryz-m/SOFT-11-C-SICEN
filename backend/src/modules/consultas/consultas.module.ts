import {
  Controller,
  ForbiddenException,
  Get,
  Module,
  Param,
  Query,
} from '@nestjs/common';

import { Roles } from '../../common/decorators/roles.decorator';
import { UsuarioActual } from '../../common/decorators/usuario-actual.decorator';
import { CensosModule } from '../censos/censos.module';
import { CensosService } from '../censos/censos.service';
import { CentrosModule } from '../centros/centros.module';
import { CentrosService } from '../centros/centros.service';
import { FormulariosModule } from '../formularios/formularios.module';
import { FormulariosService } from '../formularios/formularios.service';
import { UsuariosModule } from '../usuarios/usuarios.module';
import { UsuariosService } from '../usuarios/usuarios.service';

@Roles('COLABORADOR_SEGUIMIENTO')
@Controller('colaborador/centros')
export class ColaboradorCentrosController {
  constructor(
    private readonly centrosService: CentrosService,
    private readonly usuariosService: UsuariosService,
    private readonly formulariosService: FormulariosService,
  ) {}

  @Get()
  async obtenerCentros(
    @UsuarioActual() usuario: { _id: { toString(): string } },
  ) {
    const usuarioId = usuario._id.toString();
    const centros = await this.centrosService.findAll({});

    if (!usuarioId) {
      return centros;
    }

    const permitidos =
      await this.usuariosService.getCentrosPermitidos(usuarioId);

    if (permitidos === null) {
      return centros;
    }

    const ids = new Set(permitidos.map(String));
    return centros.filter((centro) => ids.has(String(centro._id)));
  }

  @Get(':id/formularios')
  async obtenerFormularios(
    @Param('id') id: string,
    @UsuarioActual() usuario: { _id: { toString(): string } },
  ) {
    await this.obtenerCentroPermitido(id, usuario._id.toString());
    return this.formulariosService.findAll({ activo: 'true' });
  }

  @Get(':id')
  async obtenerCentro(
    @Param('id') id: string,
    @UsuarioActual() usuario: { _id: { toString(): string } },
  ) {
    return this.obtenerCentroPermitido(id, usuario._id.toString());
  }

  private async obtenerCentroPermitido(id: string, usuarioId?: string) {
    const centro = await this.centrosService.findOne(id);

    if (!usuarioId) {
      return centro;
    }

    const permitidos =
      await this.usuariosService.getCentrosPermitidos(usuarioId);

    if (permitidos === null) {
      return centro;
    }

    const ids = new Set(permitidos.map(String));

    if (!ids.has(id)) {
      throw new ForbiddenException('Centro no asignado');
    }

    return centro;
  }
}

@Roles('ENCARGADO')
@Controller('encargado/censos')
export class EncargadoCensosController {
  constructor(
    private readonly censosService: CensosService,
    private readonly centrosService: CentrosService,
    private readonly formulariosService: FormulariosService,
  ) {}

  @Get()
  async obtenerCensos(
    @UsuarioActual() usuario: { centro_id?: { toString(): string } },
    @Query('oferta') oferta?: string,
  ) {
    const centro = await this.obtenerCentro(usuario);
    const ofertasCentro = new Set(
      (centro.ofertas ?? []).map((item) => normalizar(item)),
    );

    if (oferta && !ofertasCentro.has(normalizar(oferta))) {
      throw new ForbiddenException('Oferta no habilitada para su centro');
    }

    const censos = await this.censosService.obtenerTodos();

    return censos.filter((censo) => {
      const ofertasCenso = censo.ofertas ?? [];
      const habilitado = ofertasCenso.some((item) =>
        ofertasCentro.has(normalizar(item)),
      );
      const coincideOferta =
        !oferta ||
        ofertasCenso.some((item) => normalizar(item) === normalizar(oferta));

      return habilitado && coincideOferta;
    });
  }

  @Get(':id')
  async obtenerCenso(
    @Param('id') id: string,
    @UsuarioActual() usuario: { centro_id?: { toString(): string } },
  ) {
    const censo = await this.censosService.obtenerUno(id);
    const centro = await this.obtenerCentro(usuario);
    const ofertasCentro = new Set(
      (centro.ofertas ?? []).map((item) => normalizar(item)),
    );
    const ofertasCenso = censo.ofertas ?? [];

    if (
      !ofertasCenso.some((item) => ofertasCentro.has(normalizar(item)))
    ) {
      throw new ForbiddenException('Censo no habilitado para su centro');
    }

    const ids = new Set((censo.formulario_ids ?? []).map(String));
    const formularios = (await this.formulariosService.findAll({}))
      .filter((formulario) => ids.has(String(formulario._id)))
      .map((formulario) => ({
        _id: formulario._id,
        codigo: formulario.codigo,
        nombre: formulario.nombre,
        version: formulario.version,
        estado: formulario.estado,
      }));

    return Object.assign({}, censo, { formularios });
  }

  private async obtenerCentro(usuario: {
    centro_id?: { toString(): string };
  }) {
    if (!usuario.centro_id) {
      throw new ForbiddenException('El usuario no tiene centro asignado');
    }

    return this.centrosService.findOne(usuario.centro_id.toString());
  }
}

function normalizar(valor: string | null | undefined) {
  return String(valor ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

@Module({
  imports: [CentrosModule, UsuariosModule, FormulariosModule, CensosModule],
  controllers: [ColaboradorCentrosController, EncargadoCensosController],
})
export class ConsultasModule {}
