import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import {
  ESTADO_FORMULARIO_CENSAL,
  TIPO_PREGUNTA,
} from '../../common/estados';
import { Pregunta } from './schemas/pregunta.schemas';
import {
  CreateFormularioDto,
  DuplicarFormularioDto,
  PreguntaDto,
  UpdateFormularioDto,
} from './dto/formulario.dto';
import {
  Formulario,
  FormularioDocument,
} from './schemas/formularios.schema';

@Injectable()
export class FormulariosService {
  constructor(
    @InjectModel(Formulario.name)
    private readonly formulario_model: Model<FormularioDocument>,
  ) {}

  async findAll(filtros: {
    estado?: string;
    es_plantilla?: string;
    activo?: string;
  } = {}) {
    const query: Record<string, unknown> = {};

    if (filtros.estado) {
      query.estado = filtros.estado;
    }
    if (filtros.es_plantilla !== undefined) {
      query.es_plantilla = filtros.es_plantilla === 'true';
    }
    if (filtros.activo !== undefined) {
      query.estado =
        filtros.activo === 'true' ? { $ne: 'ARCHIVADO' } : 'ARCHIVADO';
    }

    return this.formulario_model.find(query).sort({ creado_en: -1 }).lean();
  }

  async plantillas() {
    return this.formulario_model
      .find({ es_plantilla: true, estado: { $ne: 'ARCHIVADO' } })
      .sort({ nombre: 1 })
      .lean();
  }

  async findOne(id: string) {
    this.validarId(id);

    const formulario = await this.formulario_model.findById(id).lean();
    if (!formulario) {
      throw new NotFoundException('Formulario no encontrado');
    }

    return formulario;
  }

  async create(dto: CreateFormularioDto, creado_por: string) {
    if (!dto.codigo || !dto.nombre) {
      throw new BadRequestException('codigo y nombre son obligatorios');
    }

    this.validarCreador(creado_por);
    this.validarPreguntas(dto.preguntas);

    const codigo = dto.codigo.toUpperCase().trim();
    const existe = await this.formulario_model.exists({ codigo });
    if (existe) {
      throw new ConflictException('El código del formulario ya existe');
    }

    return this.formulario_model.create({
      codigo,
      nombre: dto.nombre.trim(),
      version: 1,
      estado: dto.estado ?? 'BORRADOR',
      preguntas: this.normalizarPreguntas(dto.preguntas),
      es_plantilla: dto.es_plantilla ?? false,
      creado_por: new Types.ObjectId(creado_por),
    });
  }

  async update(id: string, dto: UpdateFormularioDto) {
    this.validarId(id);

    const formulario = await this.formulario_model.findById(id);
    if (!formulario) {
      throw new NotFoundException('Formulario no encontrado');
    }

    const estadoAnterior = formulario.estado;

    if (dto.codigo !== undefined) {
      const codigo = dto.codigo.toUpperCase().trim();
      const existe = await this.formulario_model.exists({
        codigo,
        _id: { $ne: formulario._id },
      });
      if (existe) {
        throw new ConflictException('El código del formulario ya existe');
      }
      formulario.codigo = codigo;
    }

    if (dto.nombre !== undefined) {
      formulario.nombre = dto.nombre.trim();
    }

    if (dto.estado !== undefined) {
      if (!ESTADO_FORMULARIO_CENSAL.includes(dto.estado)) {
        throw new BadRequestException('Estado de formulario inválido');
      }
      formulario.estado = dto.estado;
    }

    const publicando =
      dto.estado === 'PUBLICADO' && estadoAnterior !== 'PUBLICADO';

    if (
      publicando ||
      (dto.preguntas !== undefined && formulario.estado === 'PUBLICADO')
    ) {
      formulario.version += 1;
    }

    if (dto.preguntas !== undefined) {
      this.validarPreguntas(dto.preguntas);
      formulario.preguntas = this.normalizarPreguntas(dto.preguntas);
    }

    if (dto.es_plantilla !== undefined) {
      formulario.es_plantilla = dto.es_plantilla;
    }

    await formulario.save();
    return formulario;
  }

  async remove(id: string) {
    this.validarId(id);

    const formulario = await this.formulario_model.findByIdAndUpdate(
      id,
      { estado: 'ARCHIVADO' },
      { new: true },
    );

    if (!formulario) {
      throw new NotFoundException('Formulario no encontrado');
    }

    return { mensaje: 'Formulario archivado', formulario };
  }

  async duplicar(
    id: string,
    dto: DuplicarFormularioDto,
    creado_por: string,
  ) {
    this.validarId(id);

    if (!dto.codigo || !dto.nombre) {
      throw new BadRequestException('codigo y nombre son obligatorios');
    }

    this.validarCreador(creado_por);

    const original = await this.formulario_model.findById(id).lean();
    if (!original) {
      throw new NotFoundException('Formulario no encontrado');
    }

    const codigo = dto.codigo.toUpperCase().trim();
    const existe = await this.formulario_model.exists({ codigo });
    if (existe) {
      throw new ConflictException('El código del formulario ya existe');
    }

    return this.formulario_model.create({
      codigo,
      nombre: dto.nombre.trim(),
      version: 1,
      estado: 'BORRADOR',
      preguntas: [...original.preguntas],
      es_plantilla: dto.es_plantilla ?? false,
      plantilla_origen_id: original._id,
      creado_por: new Types.ObjectId(creado_por),
    });
  }

  private validarPreguntas(preguntas?: PreguntaDto[]) {
    if (!preguntas || preguntas.length === 0) {
      throw new BadRequestException('El formulario requiere al menos una pregunta');
    }

    const ids = new Set<string>();
    const ordenes = new Set<number>();

    for (const pregunta of preguntas) {
      if (!pregunta.id || !pregunta.enunciado) {
        throw new BadRequestException('Cada pregunta requiere id y enunciado');
      }
      if (ids.has(pregunta.id)) {
        throw new BadRequestException('Los id de pregunta deben ser únicos');
      }
      ids.add(pregunta.id);

      if (!TIPO_PREGUNTA.includes(pregunta.tipo)) {
        throw new BadRequestException('Tipo de pregunta inválido');
      }

      if (!Number.isInteger(pregunta.orden) || pregunta.orden < 1) {
        throw new BadRequestException('El orden de la pregunta es inválido');
      }
      if (ordenes.has(pregunta.orden)) {
        throw new BadRequestException(
          'El orden de las preguntas debe ser único',
        );
      }
      ordenes.add(pregunta.orden);

      if (pregunta.tipo === 'UNICA' || pregunta.tipo === 'MULTIPLE') {
        const opciones = (pregunta.opciones ?? [])
          .map((opcion) => opcion.trim())
          .filter(Boolean);

        if (new Set(opciones).size < 2) {
          throw new BadRequestException(
            'Las preguntas UNICA y MULTIPLE requieren al menos dos opciones distintas',
          );
        }
      }
    }
  }

  private normalizarPreguntas(preguntas: PreguntaDto[]) {
    return preguntas
      .map((pregunta) => ({
        id: pregunta.id,
        tipo: pregunta.tipo,
        enunciado: pregunta.enunciado.trim(),
        opciones:
          pregunta.tipo === 'DESCRIPCION'
            ? []
            : [...new Set((pregunta.opciones ?? []).map((o) => o.trim()))],
        obligatoria: pregunta.obligatoria ?? true,
        orden: pregunta.orden,
        validaciones: pregunta.validaciones,
      }))
      .sort((a, b) => a.orden - b.orden) as unknown as Pregunta[];
  }

  private validarCreador(creado_por: string) {
    if (!Types.ObjectId.isValid(creado_por)) {
      throw new BadRequestException('creado_por inválido');
    }
  }

  private validarId(id: string) {
    if (!id || !Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Formulario inválido');
    }
  }
}
