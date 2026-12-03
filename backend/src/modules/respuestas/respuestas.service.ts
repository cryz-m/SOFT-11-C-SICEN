import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import {
  Censos,
  CensoDocument,
} from '../censos/schemas/censos.schemas';
import { HistorialService } from '../historial/historial.service';
import {
  EstadoRespuesta,
  Respuesta,
  RespuestaDocument,
} from './schemas/respuestas.schemas';

type Autor = {
  _id: { toString(): string };
  nombre: string;
};

type PreguntaSnapshot = {
  id: string;
  tipo: 'UNICA' | 'MULTIPLE' | 'DESCRIPCION';
  enunciado: string;
  opciones?: string[];
  obligatoria?: boolean;
  orden?: number;
  validaciones?: {
    min?: number;
    max?: number;
    minSeleccion?: number;
    maxSeleccion?: number;
    patron?: string;
  };
};

@Injectable()
export class RespuestasService {
  constructor(
    @InjectModel(Respuesta.name)
    private readonly respuesta_model: Model<RespuestaDocument>,
    @InjectModel(Censos.name)
    private readonly censo_model: Model<CensoDocument>,
    private readonly historial_service: HistorialService,
  ) {}

  async obtenerTodas(estado?: string, centros?: string[]) {
    const query: Record<string, unknown> = {};

    if (estado) {
      query.estado = estado;
    }

    if (centros) {
      if (centros.length === 0) {
        return [];
      }
      query['centro_snapshot.nombre'] = { $in: centros };
    }

    const respuestas = await this.respuesta_model
      .find(query)
      .sort({ enviado_en: -1, _id: -1 })
      .lean();

    const censos = await this.cargarCensos(respuestas);
    return respuestas.map((respuesta) =>
      this.proyectar(respuesta, censos),
    );
  }

  async obtenerUna(id: string) {
    const respuesta = await this.buscar(id);
    const censos = await this.cargarCensos([respuesta]);
    return this.proyectar(respuesta, censos);
  }

  async actualizar(id: string, datos: Record<string, any>, autor: Autor) {
    const respuesta = await this.buscarDocumento(id);

    if (!['BORRADOR', 'SUBSANAR'].includes(respuesta.estado)) {
      throw new BadRequestException(
        'Solo se puede editar en BORRADOR o SUBSANAR',
      );
    }

    if (!datos.datos || typeof datos.datos !== 'object') {
      throw new BadRequestException('El cuerpo requiere datos');
    }

    const preguntas = this.preguntas(respuesta);
    const actuales = new Map(
      (respuesta.respuestas ?? []).map((item) => [
        item.pregunta_id,
        item,
      ]),
    );

    for (const pregunta of preguntas) {
      if (
        !Object.prototype.hasOwnProperty.call(datos.datos, pregunta.id)
      ) {
        continue;
      }

      const valor = this.normalizarValor(pregunta, datos.datos[pregunta.id]);

      actuales.set(pregunta.id, {
        pregunta_id: pregunta.id,
        tipo: pregunta.tipo,
        valor,
        actualizado_en: new Date(),
      } as any);
    }

    respuesta.respuestas = [...actuales.values()];
    await respuesta.save();
    await this.registrarEvento('GUARDAR', respuesta, autor, {
      version: respuesta.version_actual,
    });

    const censos = await this.cargarCensos([respuesta]);
    return this.proyectar(respuesta, censos);
  }

  async completitud(id: string) {
    const respuesta = await this.buscarDocumento(id);
    return this.calcularCompletitud(respuesta);
  }

  async enviar(id: string, autor: Autor) {
    const respuesta = await this.buscarDocumento(id);

    if (respuesta.estado !== 'BORRADOR') {
      throw new BadRequestException('Solo se puede enviar desde BORRADOR');
    }

    await this.validarCensoAbierto(respuesta);

    const completitud = this.calcularCompletitud(respuesta);

    if (!completitud.completo) {
      const detalles = [
        ...completitud.faltantes,
        ...completitud.errores,
      ];
      throw new BadRequestException(
        `Formulario incompleto: ${detalles.join(', ')}`,
      );
    }

    respuesta.estado = EstadoRespuesta.EN_REVISION;
    respuesta.enviado_en = new Date();
    this.agregarVersion(respuesta, autor);

    await respuesta.save();
    await this.registrarEvento('ENVIAR', respuesta, autor, {
      version: respuesta.version_actual,
    });
    const censos = await this.cargarCensos([respuesta]);
    return this.proyectar(respuesta, censos);
  }

  async reenviar(id: string, autor: Autor) {
    const respuesta = await this.buscarDocumento(id);

    if (respuesta.estado !== 'SUBSANAR') {
      throw new BadRequestException('Solo se puede reenviar desde SUBSANAR');
    }

    await this.validarCensoAbierto(respuesta);
    this.validarCorreccion(respuesta);

    respuesta.version_actual = (respuesta.version_actual ?? 1) + 1;
    respuesta.estado = EstadoRespuesta.EN_REVISION;
    respuesta.enviado_en = new Date();
    this.agregarVersion(respuesta, autor);

    for (const observacion of respuesta.observaciones ?? []) {
      observacion.estado = 'CORREGIDA';
    }

    await respuesta.save();
    await this.registrarEvento('REENVIAR', respuesta, autor, {
      version: respuesta.version_actual,
    });
    const censos = await this.cargarCensos([respuesta]);
    return this.proyectar(respuesta, censos);
  }

  async revisar(
    id: string,
    estado: 'ACEPTADO' | 'SUBSANAR' | 'FINALIZADO',
    autor: Autor,
    observacion = '',
    pregunta_id = 'general',
  ) {
    const respuesta = await this.buscarDocumento(id);

    if (
      (estado === 'ACEPTADO' || estado === 'SUBSANAR') &&
      respuesta.estado !== 'EN_REVISION'
    ) {
      throw new BadRequestException(
        'Solo se puede revisar un formulario en EN_REVISION',
      );
    }

    if (estado === 'FINALIZADO' && respuesta.estado !== 'ACEPTADO') {
      throw new BadRequestException(
        'Solo se puede finalizar un formulario en ACEPTADO',
      );
    }

    if (estado === 'SUBSANAR' && !observacion.trim()) {
      throw new BadRequestException(
        'La devolución requiere una observación',
      );
    }

    respuesta.estado = estado as EstadoRespuesta;
    respuesta.revisado_en = new Date();

    if (estado === 'SUBSANAR') {
      if (
        pregunta_id !== 'general' &&
        !this.preguntas(respuesta).some(
          (pregunta) => pregunta.id === pregunta_id,
        )
      ) {
        throw new BadRequestException(
          'La pregunta observada no pertenece al formulario',
        );
      }

      respuesta.observaciones.push({
        pregunta_id,
        mensaje: observacion.trim(),
        autor_id: new Types.ObjectId(autor._id.toString()),
        autor_nombre: autor.nombre,
        fecha: new Date(),
        estado: 'PENDIENTE',
      } as any);
    }

    await respuesta.save();
    await this.registrarEvento(
      estado === 'SUBSANAR'
        ? 'DEVOLVER'
        : estado === 'ACEPTADO'
          ? 'ACEPTAR'
          : 'FINALIZAR',
      respuesta,
      autor,
      { observacion: observacion.trim() || undefined },
    );
    const censos = await this.cargarCensos([respuesta]);
    return this.proyectar(respuesta, censos);
  }

  async obtenerObservaciones(id: string) {
    const respuesta = await this.buscarDocumento(id);

    return (respuesta.observaciones ?? []).map((observacion) => ({
      pregunta_id: observacion.pregunta_id,
      mensaje: observacion.mensaje,
      estado: observacion.estado,
      autor: observacion.autor_nombre,
      fecha: observacion.fecha,
    }));
  }

  async obtenerVersiones(id: string) {
    const respuesta = await this.buscarDocumento(id);
    const preguntas = this.preguntas(respuesta);

    return (respuesta.versiones ?? [])
      .map((version) => this.proyectarVersion(version, preguntas))
      .sort((a, b) => b.numero - a.numero);
  }

  async obtenerVersion(id: string, numero: number) {
    const versiones = await this.obtenerVersiones(id);
    const version = versiones.find((item) => item.numero === numero);

    if (!version) {
      throw new NotFoundException('Versión no encontrada');
    }

    return version;
  }

  private async buscar(id: string) {
    if (!id || !Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Respuesta de formulario no encontrada');
    }

    const respuesta = await this.respuesta_model.findById(id).lean();

    if (!respuesta) {
      throw new NotFoundException('Respuesta de formulario no encontrada');
    }

    return respuesta;
  }

  private async buscarDocumento(id: string) {
    if (!id || !Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Respuesta de formulario no encontrada');
    }

    const respuesta = await this.respuesta_model.findById(id);

    if (!respuesta) {
      throw new NotFoundException('Respuesta de formulario no encontrada');
    }

    return respuesta;
  }

  private validarCorreccion(respuesta: RespuestaDocument) {
    const versiones = respuesta.versiones ?? [];

    if (versiones.length === 0) {
      return;
    }

    const anterior = versiones[versiones.length - 1];
    const previas = new Map(
      (anterior.respuestas ?? []).map((item) => [
        item.pregunta_id,
        JSON.stringify(item.valor ?? null),
      ]),
    );
    const corregida = (respuesta.respuestas ?? []).some(
      (item) =>
        previas.get(item.pregunta_id) !==
        JSON.stringify(item.valor ?? null),
    );

    if (!corregida) {
      throw new BadRequestException(
        'Debe corregir al menos una respuesta antes de reenviar',
      );
    }
  }

  private async registrarEvento(
    accion: string,
    respuesta: RespuestaDocument,
    autor: Autor,
    detalle: Record<string, unknown> = {},
  ) {
    await this.historial_service.registrar({
      actor_id: autor._id.toString(),
      actor_nombre: autor.nombre,
      accion,
      entidad: 'RESPUESTA',
      entidad_id: respuesta._id.toString(),
      centro_id: respuesta.centro_id.toString(),
      censo_id: respuesta.censo_id.toString(),
      detalle: {
        codigo: respuesta.codigo,
        estado: respuesta.estado,
        ...detalle,
      },
    });
  }

  private async validarCensoAbierto(respuesta: RespuestaDocument) {
    const censo = await this.censo_model.findById(respuesta.censo_id);

    if (!censo || censo.estado !== 'ABIERTO') {
      throw new BadRequestException(
        'El censo no está abierto para envíos',
      );
    }
  }

  private preguntas(respuesta: RespuestaDocument): PreguntaSnapshot[] {
    const formulario = respuesta.formulario_snapshot as {
      preguntas?: PreguntaSnapshot[];
    };

    return Array.isArray(formulario?.preguntas)
      ? formulario.preguntas
      : [];
  }

  private normalizarValor(pregunta: PreguntaSnapshot, valor: unknown) {
    if (pregunta.tipo !== 'UNICA' || !Array.isArray(pregunta.opciones)) {
      return valor;
    }

    const buscado =
      typeof valor === 'string' ? valor.trim().toLowerCase() : '';
    return (
      pregunta.opciones.find(
        (opcion) => opcion.trim().toLowerCase() === buscado,
      ) ?? valor
    );
  }

  private calcularCompletitud(respuesta: RespuestaDocument) {
    const preguntas = this.preguntas(respuesta);
    const valores = new Map(
      (respuesta.respuestas ?? []).map((item) => [
        item.pregunta_id,
        item.valor,
      ]),
    );
    const faltantes = preguntas
      .filter((pregunta) => pregunta.obligatoria)
      .filter((pregunta) => {
        const valor = valores.get(pregunta.id);
        return (
          valor === undefined ||
          valor === null ||
          valor === '' ||
          (Array.isArray(valor) && valor.length === 0)
        );
      })
      .map((pregunta) => pregunta.id);
    const errores = preguntas
      .filter((pregunta) => !faltantes.includes(pregunta.id))
      .map((pregunta) => ({
        pregunta,
        error: this.validarReglas(pregunta, valores.get(pregunta.id)),
      }))
      .filter((item) => Boolean(item.error))
      .map((item) => `${item.pregunta.enunciado}: ${item.error}`);
    const evaluadas = preguntas.length;
    const porcentaje =
      evaluadas === 0
        ? 100
        : Math.round(
            ((evaluadas - faltantes.length - errores.length) / evaluadas) *
              100,
          );

    return {
      completo: faltantes.length === 0 && errores.length === 0,
      porcentaje,
      faltantes,
      errores,
    };
  }

  private validarReglas(
    pregunta: PreguntaSnapshot,
    valor: unknown,
  ): string | null {
    const reglas = pregunta.validaciones;

    if (!reglas) {
      return null;
    }

    if (pregunta.tipo === 'MULTIPLE') {
      const cantidad = Array.isArray(valor) ? valor.length : 0;

      if (
        reglas.minSeleccion !== undefined &&
        cantidad < reglas.minSeleccion
      ) {
        return `seleccione al menos ${reglas.minSeleccion} opciones`;
      }

      if (
        reglas.maxSeleccion !== undefined &&
        cantidad > reglas.maxSeleccion
      ) {
        return `seleccione como máximo ${reglas.maxSeleccion} opciones`;
      }

      return null;
    }

    if (pregunta.tipo !== 'DESCRIPCION') {
      return null;
    }

    const texto =
      typeof valor === 'string'
        ? valor.trim()
        : typeof valor === 'number' || typeof valor === 'boolean'
          ? String(valor)
          : valor == null
            ? ''
            : JSON.stringify(valor) ?? '';

    if (!texto) {
      return null;
    }

    if (reglas.patron) {
      try {
        if (!new RegExp(reglas.patron).test(texto)) {
          return 'no cumple el formato requerido';
        }
      } catch {
        return null;
      }
    }

    const numero = Number(texto);

    if (!Number.isFinite(numero)) {
      return null;
    }

    if (reglas.min !== undefined && numero < reglas.min) {
      return `el valor mínimo es ${reglas.min}`;
    }

    if (reglas.max !== undefined && numero > reglas.max) {
      return `el valor máximo es ${reglas.max}`;
    }

    return null;
  }

  private agregarVersion(respuesta: RespuestaDocument, autor: Autor) {
    respuesta.versiones.push({
      numero: respuesta.version_actual ?? 1,
      estado: respuesta.estado,
      respuestas: (respuesta.respuestas ?? []).map((item) =>
        Object.assign({}, item),
      ),
      observaciones: (respuesta.observaciones ?? []).map((item) =>
        Object.assign({}, item),
      ),
      autor_id: new Types.ObjectId(autor._id.toString()),
      autor_nombre: autor.nombre,
      fecha: new Date(),
      comentario: '',
    } as any);
  }

  private proyectarVersion(
    version: any,
    preguntas: PreguntaSnapshot[],
  ) {
    return {
      numero: version.numero,
      estado: version.estado,
      fecha: version.fecha,
      observacion: version.comentario ?? '',
      autor: version.autor_nombre,
      respuestas: version.respuestas ?? [],
      preguntas,
    };
  }

  private async cargarCensos(respuestas: any[]) {
    const ids = [
      ...new Set(
        respuestas.map((respuesta) => String(respuesta.censo_id)),
      ),
    ];
    const censos = await this.censo_model
      .find({ _id: { $in: ids } })
      .select('codigo')
      .lean();

    return new Map(censos.map((censo) => [String(censo._id), censo]));
  }

  private proyectar(respuesta: any, censos: Map<string, any>) {
    const centro = respuesta.centro_snapshot ?? {};
    const formulario = respuesta.formulario_snapshot ?? {};
    const observaciones = respuesta.observaciones ?? [];
    const datos = Object.fromEntries(
      (respuesta.respuestas ?? []).map((item: any) => [
        item.pregunta_id,
        item.valor,
      ]),
    );

    return {
      id: String(respuesta._id),
      _id: String(respuesta._id),
      codigo: respuesta.codigo,
      codigoCenso:
        censos.get(String(respuesta.censo_id))?.codigo ?? '',
      centroEducativo: centro.nombre ?? '',
      codigoPresupuestario: centro.codigo ?? '',
      formulario: `${formulario.codigo ?? ''} · ${
        formulario.nombre ?? ''
      }`.trim(),
      fechaEnvio: respuesta.enviado_en
        ? new Date(respuesta.enviado_en).toISOString()
        : '',
      estado: respuesta.estado,
      observacion: observaciones.map((item: any) => item.mensaje).join(' '),
      datos,
      versionActual: respuesta.version_actual ?? 1,
      preguntas: Array.isArray(formulario.preguntas)
        ? formulario.preguntas
        : [],
      formulario_snapshot: formulario,
      observaciones,
      versiones: respuesta.versiones ?? [],
    };
  }
}
