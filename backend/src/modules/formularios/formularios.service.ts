import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import {
  ESTADO_FORMULARIO,
  TIPO_DATO,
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
      query.activo = filtros.activo === 'true';
    }

    return this.formulario_model.find(query).sort({ creado_en: -1 }).lean();
  }

  async plantillas() {
    return this.formulario_model
      .find({ es_plantilla: true, activo: true })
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

  async create(dto: CreateFormularioDto) {
    if (!dto.codigo || !dto.nombre || !dto.creado_por) {
      throw new BadRequestException(
        'codigo, nombre y creado_por son obligatorios',
      );
    }

    this.validarCreador(dto.creado_por);
    this.validarPreguntas(dto.preguntas);

    const codigo = dto.codigo.toUpperCase().trim();
    const existe = await this.formulario_model.exists({ codigo });
    if (existe) {
      throw new ConflictException('El código del formulario ya existe');
    }

    return this.formulario_model.create({
      codigo,
      nombre: dto.nombre.trim(),
      version: dto.version ?? 1,
      estado: dto.estado ?? 'BORRADOR',
      preguntas: this.normalizarPreguntas(dto.preguntas),
      es_plantilla: dto.es_plantilla ?? false,
      creado_por: new Types.ObjectId(dto.creado_por),
      activo: true,
    });
  }

  async update(id: string, dto: UpdateFormularioDto) {
    this.validarId(id);

    const formulario = await this.formulario_model.findById(id);
    if (!formulario) {
      throw new NotFoundException('Formulario no encontrado');
    }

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

    if (dto.version !== undefined) {
      formulario.version = dto.version;
    }

    if (dto.estado !== undefined) {
      if (!ESTADO_FORMULARIO.includes(dto.estado)) {
        throw new BadRequestException('Estado de formulario inválido');
      }
      formulario.estado = dto.estado;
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
      { activo: false },
      { new: true },
    );

    if (!formulario) {
      throw new NotFoundException('Formulario no encontrado');
    }

    return { mensaje: 'Formulario archivado', formulario };
  }

  async duplicar(id: string, dto: DuplicarFormularioDto) {
    this.validarId(id);

    if (!dto.codigo || !dto.nombre || !dto.creado_por) {
      throw new BadRequestException(
        'codigo, nombre y creado_por son obligatorios',
      );
    }

    this.validarCreador(dto.creado_por);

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
      preguntas: original.preguntas.map((pregunta) => ({ ...pregunta })),
      es_plantilla: dto.es_plantilla ?? false,
      plantilla_origen_id: original._id,
      creado_por: new Types.ObjectId(dto.creado_por),
      activo: true,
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

      if (
        (pregunta.tipo === 'UNICA' || pregunta.tipo === 'MULTIPLE') &&
        (!pregunta.opciones || pregunta.opciones.length < 2)
      ) {
        throw new BadRequestException(
          'Las preguntas UNICA y MULTIPLE requieren al menos dos opciones',
        );
      }

      if (
        pregunta.validaciones?.tipo_dato &&
        !TIPO_DATO.includes(pregunta.validaciones.tipo_dato)
      ) {
        throw new BadRequestException('Tipo de dato inválido');
      }
    }
  }

  private normalizarPreguntas(preguntas: PreguntaDto[]) {
    return preguntas
      .map((pregunta) => ({
        id: pregunta.id,
        codigo: pregunta.codigo,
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
