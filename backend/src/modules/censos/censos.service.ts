import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { ESTADO_CENSO } from '../../common/estados';
import { Centro } from '../centros/schemas/centro.schema';
import { Formulario } from '../formularios/schemas/formularios.schema';
import { Respuesta } from '../respuestas/schemas/respuestas.schemas';
import {
  ActualizarCensoDto,
  CrearCensoDto,
} from './dto/crear-censos.dto';
import { Censos, CensoDocument } from './schemas/censos.schemas';

@Injectable()
export class CensosService {
  constructor(
    @InjectModel(Censos.name)
    private readonly censo_model: Model<CensoDocument>,
    @InjectModel(Formulario.name)
    private readonly formulario_model: Model<Formulario>,
    @InjectModel(Respuesta.name)
    private readonly respuesta_model: Model<Respuesta>,
    @InjectModel(Centro.name)
    private readonly centro_model: Model<Centro>,
  ) {}

  async obtenerTodos() {
    return this.censo_model
      .find()
      .sort({ fecha_apertura: -1 })
      .lean();
  }

  async crear(dto: CrearCensoDto, creado_por: string) {
    this.validarFechas(dto.fecha_apertura, dto.fecha_cierre);
    await this.validarFormularios(dto.formulario_ids);

    const codigo = await this.generarCodigo(dto.codigo);

    const creado = await this.censo_model.create({
      codigo,
      nombre: dto.nombre.trim(),
      ofertas: this.normalizarOfertas(dto.ofertas),
      formulario_ids: dto.formulario_ids.map(
        (id) => new Types.ObjectId(id),
      ),
      fecha_apertura: new Date(dto.fecha_apertura),
      fecha_cierre: new Date(dto.fecha_cierre),
      estado: dto.estado ?? 'ABIERTO',
      creado_por: new Types.ObjectId(creado_por),
    });

    if (creado.estado === 'ABIERTO') {
      await this.generarFolios(creado as any);
    }

    return creado;
  }

  async obtenerUno(id: string) {
    this.validarId(id);

    const censo = await this.censo_model.findById(id).lean();

    if (!censo) {
      throw new NotFoundException('Censo no encontrado');
    }

    return censo;
  }

  async actualizar(id: string, dto: ActualizarCensoDto) {
    this.validarId(id);

    const censo = await this.censo_model.findById(id);
    if (!censo) {
      throw new NotFoundException('Censo no encontrado');
    }

    if (dto.codigo !== undefined) {
      const codigo = dto.codigo.toUpperCase().trim();
      const existe = await this.censo_model.exists({
        codigo,
        _id: { $ne: censo._id },
      });

      if (existe) {
        throw new ConflictException('El código del censo ya existe');
      }

      censo.codigo = codigo;
    }

    if (dto.nombre !== undefined) {
      censo.nombre = dto.nombre.trim();
    }

    if (dto.ofertas !== undefined) {
      censo.ofertas = this.normalizarOfertas(dto.ofertas);
    }

    if (dto.formulario_ids !== undefined) {
      await this.validarFormularios(dto.formulario_ids);
      censo.formulario_ids = dto.formulario_ids.map(
        (formulario_id) => new Types.ObjectId(formulario_id),
      );
    }

    if (dto.fecha_apertura !== undefined) {
      censo.fecha_apertura = new Date(dto.fecha_apertura);
    }

    if (dto.fecha_cierre !== undefined) {
      censo.fecha_cierre = new Date(dto.fecha_cierre);
    }

    this.validarFechas(
      censo.fecha_apertura.toISOString(),
      censo.fecha_cierre.toISOString(),
    );

    if (dto.estado !== undefined) {
      censo.estado = dto.estado;
    }

    await censo.save();

    if (censo.estado === 'ABIERTO') {
      await this.generarFolios(censo as any);
    }

    return censo;
  }

  async cambiarEstado(id: string, nuevoEstado: string) {
    if (!ESTADO_CENSO.includes(nuevoEstado)) {
      throw new BadRequestException('Estado de censo inválido');
    }

    const censo = await this.obtenerUno(id);
    const actualizado = await this.censo_model.findByIdAndUpdate(
      id,
      { estado: nuevoEstado },
      { new: true },
    );

    if (nuevoEstado === 'ABIERTO') {
      await this.generarFolios(censo);
    }

    if (nuevoEstado === 'CERRADO') {
      await this.respuesta_model.updateMany(
        {
          censo_id: new Types.ObjectId(String(censo._id)),
          estado: 'ACEPTADO',
        } as any,
        { $set: { estado: 'FINALIZADO' } },
      );
    }

    return actualizado;
  }

  private async generarFolios(censo: {
    _id: unknown;
    ofertas?: string[];
    formulario_ids?: unknown[];
  }) {
    const centros = await this.centro_model
      .find({
        estado: 'ACTIVO',
        ofertas: { $in: censo.ofertas ?? [] },
      })
      .lean();
    const formularios = await this.formulario_model
      .find({
        _id: { $in: censo.formulario_ids ?? [] },
        estado: { $ne: 'ARCHIVADO' },
      })
      .lean();

    for (const centro of centros) {
      for (const formulario of formularios) {
        const filtro = {
          censo_id: new Types.ObjectId(String(censo._id)),
          centro_id: centro._id,
          formulario_id: formulario._id,
        };
        const existe = await this.respuesta_model.exists(filtro);

        if (existe) {
          continue;
        }

        await this.respuesta_model.create({
          codigo: await this.generarCodigoFolio(),
          ...filtro,
          centro_snapshot: centro,
          formulario_snapshot: formulario,
          estado: 'BORRADOR',
          version_actual: 1,
          respuestas: [],
          observaciones: [],
          versiones: [],
        } as any);
      }
    }
  }

  private async generarCodigoFolio() {
    const anio = new Date().getFullYear();
    let numero = (await this.respuesta_model.countDocuments()) + 1;

    while (true) {
      const candidato = `FOL-${anio}-${String(numero).padStart(5, '0')}`;
      const existe = await this.respuesta_model.exists({ codigo: candidato });

      if (!existe) {
        return candidato;
      }

      numero += 1;
    }
  }

  private normalizarOfertas(ofertas: string[]) {
    return [...new Set(ofertas.map((oferta) => oferta.trim()))];
  }

  private async validarFormularios(formulario_ids: string[]) {
    const ids = [...new Set(formulario_ids)];

    if (ids.some((id) => !Types.ObjectId.isValid(id))) {
      throw new BadRequestException('Uno o más formularios son inválidos');
    }

    const existentes = await this.formulario_model.countDocuments({
      _id: { $in: ids },
      estado: { $ne: 'ARCHIVADO' },
    });

    if (existentes !== ids.length) {
      throw new BadRequestException(
        'Uno o más formularios no existen o están archivados',
      );
    }
  }

  private async generarCodigo(codigo?: string) {
    if (codigo) {
      const normalizado = codigo.toUpperCase().trim();
      const existe = await this.censo_model.exists({ codigo: normalizado });

      if (existe) {
        throw new ConflictException('El código del censo ya existe');
      }

      return normalizado;
    }

    const anio = new Date().getFullYear();
    let numero = (await this.censo_model.countDocuments()) + 1;

    while (true) {
      const candidato = `CEN-${anio}-${String(numero).padStart(2, '0')}`;
      const existe = await this.censo_model.exists({ codigo: candidato });

      if (!existe) {
        return candidato;
      }

      numero += 1;
    }
  }

  private validarFechas(apertura: string, cierre: string) {
    if (new Date(cierre) < new Date(apertura)) {
      throw new BadRequestException(
        'La fecha de cierre debe ser igual o posterior a la apertura',
      );
    }
  }

  private validarId(id: string) {
    if (!id || !Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Censo inválido');
    }
  }
}
