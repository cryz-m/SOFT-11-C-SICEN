import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { Censos } from '../censos/schemas/censos.schemas';
import { Centro } from '../centros/schemas/centro.schema';
import { Evento, EventoDocument } from './schemas/evento.schema';

export interface RegistroHistorial {
  id: string;
  fecha: string;
  usuario: string;
  rol: string;
  accion: string;
  detalle: string;
  centro?: string;
  censo?: string;
}

export interface FiltrosGestiones {
  centro?: string;
  censo?: string;
}

const ETIQUETAS_ACCION: Record<string, string> = {
  INICIAR_SESION: 'Inicio de sesión',
  CERRAR_SESION: 'Cierre de sesión',
  CREAR: 'Creación',
  ACTUALIZAR: 'Actualización',
  ARCHIVAR: 'Archivado',
  DUPLICAR: 'Duplicado',
  ABRIR: 'Apertura',
  PAUSAR: 'Pausa',
  CERRAR: 'Cierre',
  GUARDAR: 'Guardado',
  ENVIAR: 'Envío final',
  REENVIAR: 'Reenvío',
  ACEPTAR: 'Aceptación',
  DEVOLVER: 'Devolución con observaciones',
  FINALIZAR: 'Finalización',
};

export interface DatosEvento {
  actor_id: string;
  actor_nombre: string;
  accion: string;
  entidad: string;
  entidad_id: string;
  centro_id?: string;
  censo_id?: string;
  detalle?: Record<string, unknown>;
}

@Injectable()
export class HistorialService {
  constructor(
    @InjectModel(Evento.name)
    private readonly evento_model: Model<EventoDocument>,
    @InjectModel(Centro.name)
    private readonly centro_model: Model<Centro>,
    @InjectModel(Censos.name)
    private readonly censo_model: Model<Censos>,
  ) {}

  async registrar(datos: DatosEvento) {
    return this.evento_model.create({
      fecha: new Date(),
      actor_id: new Types.ObjectId(datos.actor_id),
      actor_nombre: datos.actor_nombre,
      accion: datos.accion,
      entidad: datos.entidad,
      entidad_id: new Types.ObjectId(datos.entidad_id),
      centro_id: datos.centro_id
        ? new Types.ObjectId(datos.centro_id)
        : undefined,
      censo_id: datos.censo_id
        ? new Types.ObjectId(datos.censo_id)
        : undefined,
      detalle: datos.detalle,
    });
  }

  async obtenerGestiones(
    filtros: FiltrosGestiones = {},
  ): Promise<RegistroHistorial[]> {
    const query: Record<string, unknown> = {
      centro_id: { $exists: true, $ne: null },
    };

    if (filtros.centro) {
      const centros = await this.centro_model
        .find({
          $or: [
            { codigo: filtros.centro },
            { nombre: filtros.centro },
          ],
        })
        .select('_id')
        .lean();

      if (centros.length === 0) {
        return [];
      }

      query.centro_id = { $in: centros.map((centro) => centro._id) };
    }

    if (filtros.censo) {
      const censos = await this.censo_model
        .find({ codigo: filtros.censo })
        .select('_id')
        .lean();

      if (censos.length === 0) {
        return [];
      }

      query.censo_id = { $in: censos.map((censo) => censo._id) };
    }

    const eventos = await this.evento_model
      .find(query)
      .sort({ fecha: -1 })
      .limit(500)
      .lean();

    return this.proyectar(eventos);
  }

  async obtenerPropio(
    actor_id: string,
  ): Promise<RegistroHistorial[]> {
    if (!actor_id || !Types.ObjectId.isValid(actor_id)) {
      return [];
    }

    const eventos = await this.evento_model
      .find({ actor_id: new Types.ObjectId(actor_id) })
      .sort({ fecha: -1 })
      .limit(500)
      .lean();

    return this.proyectar(eventos);
  }

  private describirDetalle(detalle: unknown) {
    if (!detalle) {
      return '';
    }

    if (typeof detalle === 'string') {
      return detalle;
    }

    if (typeof detalle !== 'object') {
      return JSON.stringify(detalle) ?? '';
    }

    const datos = detalle as Record<string, unknown>;
    const partes: string[] = [];

    for (const clave of [
      'codigo',
      'nombre',
      'estado',
      'version',
      'correo',
      'observacion',
    ]) {
      const valor = datos[clave];

      if (valor === undefined || valor === null || valor === '') {
        continue;
      }

      const texto =
        typeof valor === 'string'
          ? valor
          : typeof valor === 'number' || typeof valor === 'boolean'
            ? String(valor)
            : JSON.stringify(valor) ?? '';

      partes.push(
        clave === 'correo' ? texto : `${clave}: ${texto}`,
      );
    }

    return partes.join(' · ');
  }

  private async proyectar(eventos: any[]) {
    const centroIds = [
      ...new Set(
        eventos
          .map((evento) => String(evento.centro_id ?? ''))
          .filter(Boolean),
      ),
    ];
    const censoIds = [
      ...new Set(
        eventos
          .map((evento) => String(evento.censo_id ?? ''))
          .filter(Boolean),
      ),
    ];
    const centros = await this.centro_model
      .find({ _id: { $in: centroIds } })
      .select('codigo nombre')
      .lean();
    const censos = await this.censo_model
      .find({ _id: { $in: censoIds } })
      .select('codigo')
      .lean();
    const mapaCentros = new Map(
      centros.map((centro) => [String(centro._id), centro.nombre]),
    );
    const mapaCensos = new Map(
      censos.map((censo) => [String(censo._id), censo.codigo]),
    );

    return eventos.map((evento) => ({
      id: String(evento._id),
      fecha: new Date(evento.fecha).toISOString(),
      usuario: evento.actor_nombre,
      rol: '',
      accion: ETIQUETAS_ACCION[evento.accion] ?? evento.accion,
      detalle: this.describirDetalle(evento.detalle),
      centro: mapaCentros.get(String(evento.centro_id ?? '')) ?? '',
      censo: mapaCensos.get(String(evento.censo_id ?? '')) ?? '',
    }));
  }
}
