import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { Centro } from '../centros/schemas/centro.schema';
import { Censos } from '../censos/schemas/censos.schemas';
import { Respuesta } from '../respuestas/schemas/respuestas.schemas';

export interface ReporteSeguimiento {
  codigoCenso: string;
  codigoCentro: string;
  nombreCentro: string;
  completados: number;
  pendientes: number;
  enSubsanar: number;
  enProceso: number;
  porcentajeAvance: number;
}

export interface ReporteCorte {
  fecha: string;
  codigoCentro: string;
  nombreCentro: string;
  matricula: number;
}

export interface RespuestaCortes {
  fecha: string;
  alcance: string;
  cortes: ReporteCorte[];
  totalMatricula: number;
  mensaje?: string;
}

export interface GrupoConsolidado {
  nombre: string;
  centros: number;
  formulariosEsperados: number;
  completados: number;
  subsanar: number;
  enProceso: number;
  pendientes: number;
  porcentajeAvance: number;
}

export interface ConsolidadoReportes {
  fechaUltimoCorte: string;
  indicadores: {
    centrosRegistrados: number;
    formulariosCompletados: number;
    formulariosPendientes: number;
    formulariosSubsanar: number;
    formulariosEnProceso: number;
  };
  regiones: GrupoConsolidado[];
  circuitos: GrupoConsolidado[];
  centros: GrupoConsolidado[];
  total: {
    centros: number;
    formulariosEsperados: number;
    completados: number;
    subsanar: number;
    enProceso: number;
    pendientes: number;
    porcentajeAvance: number;
  };
}

@Injectable()
export class ReportesService {
  constructor(
    @InjectModel(Censos.name)
    private readonly censo_model: Model<Censos>,
    @InjectModel(Centro.name)
    private readonly centro_model: Model<Centro>,
    @InjectModel(Respuesta.name)
    private readonly respuesta_model: Model<Respuesta>,
  ) {}

  async obtenerSeguimiento(
    censoFiltro?: string,
    centroFiltro?: string,
    centrosPermitidos?: string[],
  ): Promise<ReporteSeguimiento[]> {
    const censos = await this.cargarCensos(censoFiltro);
    const centros = await this.cargarCentros(centroFiltro, centrosPermitidos);

    if (censos.length === 0 || centros.length === 0) {
      return [];
    }

    const respuestas = await this.respuesta_model
      .find({
        censo_id: { $in: censos.map((censo) => censo._id) },
        centro_id: { $in: centros.map((centro) => centro._id) },
      })
      .lean();

    const resultados: ReporteSeguimiento[] = [];

    for (const censo of censos) {
      for (const centro of centros) {
        if (!this.aplicaCenso(censo, centro)) {
          continue;
        }

        const esperados = (censo.formulario_ids ?? []).length;
        const propias = respuestas.filter(
          (respuesta) =>
            String(respuesta.censo_id) === String(censo._id) &&
            String(respuesta.centro_id) === String(centro._id),
        );
        const completados = propias.filter((respuesta) =>
          ['ACEPTADO', 'FINALIZADO'].includes(respuesta.estado),
        ).length;
        const enSubsanar = propias.filter(
          (respuesta) => respuesta.estado === 'SUBSANAR',
        ).length;
        const enProceso = propias.filter(
          (respuesta) => respuesta.estado === 'EN_REVISION',
        ).length;
        const pendientes =
          propias.filter((respuesta) => respuesta.estado === 'BORRADOR')
            .length + Math.max(0, esperados - propias.length);

        resultados.push({
          codigoCenso: censo.codigo,
          codigoCentro: centro.codigo,
          nombreCentro: centro.nombre,
          completados,
          pendientes,
          enSubsanar,
          enProceso,
          porcentajeAvance: this.porcentaje(completados, esperados),
        });
      }
    }

    return resultados.sort(
      (a, b) =>
        a.codigoCenso.localeCompare(b.codigoCenso) ||
        a.nombreCentro.localeCompare(b.nombreCentro, 'es'),
    );
  }

  async obtenerCortes(
    fecha?: string,
    centroFiltro?: string,
    centrosPermitidos?: string[],
  ): Promise<RespuestaCortes> {
    const centros = await this.cargarCentros(
      centroFiltro,
      centrosPermitidos,
    );
    const fechaConsulta =
      fecha || (await this.obtenerUltimoCorte()).fechaUltimoCorte;

    if (centros.length === 0) {
      return {
        fecha: fechaConsulta,
        alcance: centroFiltro || 'Todos los centros',
        cortes: [],
        totalMatricula: 0,
        mensaje: 'No hay centros disponibles para el corte.',
      };
    }

    const respuestas = await this.respuesta_model
      .find({ centro_id: { $in: centros.map((centro) => centro._id) } })
      .lean();
    const cortes: ReporteCorte[] = [];

    for (const centro of centros) {
      const matricula = respuestas
        .filter(
          (respuesta) =>
            String(respuesta.centro_id) === String(centro._id) &&
            this.respuestaEnFecha(respuesta, fechaConsulta),
        )
        .reduce(
          (total, respuesta) =>
            total + this.matriculaDeRespuesta(respuesta),
          0,
        );

      if (matricula > 0) {
        cortes.push({
          fecha: fechaConsulta,
          codigoCentro: centro.codigo,
          nombreCentro: centro.nombre,
          matricula,
        });
      }
    }

    const totalMatricula = cortes.reduce(
      (total, corte) => total + corte.matricula,
      0,
    );
    const respuesta: RespuestaCortes = {
      fecha: fechaConsulta,
      alcance: centroFiltro || 'Todos los centros',
      cortes,
      totalMatricula,
    };

    if (cortes.length === 0) {
      respuesta.mensaje =
        'No hay datos de matrícula para la fecha y el centro seleccionados.';
    }

    return respuesta;
  }

  async obtenerConsolidado(region?: string): Promise<ConsolidadoReportes> {
    const centros = await this.centro_model
      .find({ estado: 'ACTIVO', ...(region ? { region } : {}) })
      .lean();
    const censos = await this.censo_model.find({}).lean();
    const respuestas = await this.respuesta_model
      .find(
        centros.length
          ? { centro_id: { $in: centros.map((centro) => centro._id) } }
          : { _id: { $in: [] } },
      )
      .lean();
    const fechaUltimoCorte = await this.fechaUltimoCorte();
    const regiones = this.agrupar(centros, censos, respuestas, (centro) =>
      centro.region,
    );
    const circuitos = this.agrupar(centros, censos, respuestas, (centro) =>
      centro.circuito,
    );
    const centrosAgrupados = this.agrupar(
      centros,
      censos,
      respuestas,
      (centro) => `${centro.codigo} · ${centro.nombre}`,
    );
    const total = this.sumarGrupos(regiones);

    return {
      fechaUltimoCorte,
      indicadores: {
        centrosRegistrados: total.centros,
        formulariosCompletados: total.completados,
        formulariosPendientes: total.pendientes,
        formulariosSubsanar: total.subsanar,
        formulariosEnProceso: total.enProceso,
      },
      regiones,
      circuitos,
      centros: centrosAgrupados,
      total: {
        ...total,
        porcentajeAvance: this.porcentaje(
          total.completados,
          total.formulariosEsperados,
        ),
      },
    };
  }

  private agrupar(
    centros: Array<Centro & { _id: unknown }>,
    censos: Array<Censos & { _id: unknown }>,
    respuestas: any[],
    clave: (centro: Centro) => string,
  ): GrupoConsolidado[] {
    const grupos = new Map<string, GrupoConsolidado>();

    for (const centro of centros) {
      const nombre = clave(centro) || 'Sin asignar';
      const actual = grupos.get(nombre) ?? {
        nombre,
        centros: 0,
        formulariosEsperados: 0,
        completados: 0,
        subsanar: 0,
        enProceso: 0,
        pendientes: 0,
        porcentajeAvance: 0,
      };
      actual.centros += 1;

      for (const censo of censos) {
        if (!this.aplicaCenso(censo, centro)) {
          continue;
        }

        const esperados = (censo.formulario_ids ?? []).length;
        actual.formulariosEsperados += esperados;
        const propias = respuestas.filter(
          (respuesta) =>
            String(respuesta.censo_id) === String(censo._id) &&
            String(respuesta.centro_id) === String(centro._id),
        );
        actual.completados += propias.filter((respuesta) =>
          ['ACEPTADO', 'FINALIZADO'].includes(respuesta.estado),
        ).length;
        actual.subsanar += propias.filter(
          (respuesta) => respuesta.estado === 'SUBSANAR',
        ).length;
        actual.enProceso += propias.filter(
          (respuesta) => respuesta.estado === 'EN_REVISION',
        ).length;
        actual.pendientes +=
          propias.filter((respuesta) => respuesta.estado === 'BORRADOR')
            .length + Math.max(0, esperados - propias.length);
      }

      actual.porcentajeAvance = this.porcentaje(
        actual.completados,
        actual.formulariosEsperados,
      );
      grupos.set(nombre, actual);
    }

    return [...grupos.values()].sort((a, b) =>
      a.nombre.localeCompare(b.nombre, 'es'),
    );
  }

  private sumarGrupos(grupos: GrupoConsolidado[]) {
    return grupos.reduce(
      (acumulado, actual) => ({
        centros: acumulado.centros + actual.centros,
        formulariosEsperados:
          acumulado.formulariosEsperados + actual.formulariosEsperados,
        completados: acumulado.completados + actual.completados,
        subsanar: acumulado.subsanar + actual.subsanar,
        enProceso: acumulado.enProceso + actual.enProceso,
        pendientes: acumulado.pendientes + actual.pendientes,
      }),
      {
        centros: 0,
        formulariosEsperados: 0,
        completados: 0,
        subsanar: 0,
        enProceso: 0,
        pendientes: 0,
      },
    );
  }

  async obtenerUltimoCorte() {
    return { fechaUltimoCorte: await this.fechaUltimoCorte() };
  }

  async obtenerFiltrosConsolidado() {
    const centros = await this.centro_model.find({}).lean();
    const unicos = (valores: Array<string | undefined>) =>
      [...new Set(valores.filter(Boolean) as string[])].sort((a, b) =>
        a.localeCompare(b, 'es'),
      );

    return {
      regiones: unicos(centros.map((centro) => centro.region)),
      circuitos: unicos(centros.map((centro) => centro.circuito)),
      centros: unicos(centros.map((centro) => centro.nombre)),
    };
  }

  private async cargarCensos(filtro?: string) {
    if (!filtro) {
      return this.censo_model.find({}).lean();
    }

    const opciones: Record<string, unknown>[] = [{ codigo: filtro }];

    if (Types.ObjectId.isValid(filtro)) {
      opciones.push({ _id: new Types.ObjectId(filtro) });
    }

    return this.censo_model.find({ $or: opciones }).lean();
  }

  private async cargarCentros(
    filtro?: string,
    permitidos?: string[],
  ) {
    const centros = await this.centro_model.find({}).lean();

    return centros.filter((centro) => {
      if (centro.estado !== 'ACTIVO') {
        return false;
      }

      const coincideFiltro =
        !filtro ||
        centro.codigo === filtro ||
        centro.nombre === filtro;
      const coincidePermiso =
        !permitidos ||
        permitidos.includes(centro.codigo) ||
        permitidos.includes(centro.nombre);

      return coincideFiltro && coincidePermiso;
    });
  }

  private aplicaCenso(censo: Censos, centro: { ofertas?: string[] }) {
    return (censo.ofertas ?? []).some((oferta) =>
      (centro.ofertas ?? []).includes(oferta),
    );
  }

  private respuestaEnFecha(respuesta: any, fecha: string) {
    const valor = respuesta.revisado_en ?? respuesta.enviado_en;

    if (!valor || !fecha) {
      return Boolean(valor);
    }

    return new Date(valor) <= new Date(`${fecha}T23:59:59.999Z`);
  }

  private matriculaDeRespuesta(respuesta: any) {
    const preguntas = Array.isArray(
      respuesta.formulario_snapshot?.preguntas,
    )
      ? respuesta.formulario_snapshot.preguntas
      : [];
    const enunciados = new Map<string, string>(
      preguntas.map((pregunta: any) => [
        String(pregunta.id ?? ''),
        String(pregunta.enunciado ?? ''),
      ]),
    );

    for (const item of respuesta.respuestas ?? []) {
      const id = String(item.pregunta_id ?? '');
      const texto = `${id} ${enunciados.get(id) ?? ''}`.toLowerCase();

      if (!/(matr[ií]cula|estudiante|alumno)/.test(texto)) {
        continue;
      }

      const numero = Number(item.valor);

      if (Number.isFinite(numero)) {
        return numero;
      }
    }

    return 0;
  }

  private async fechaUltimoCorte() {
    const respuesta = await this.respuesta_model
      .findOne({
        $or: [
          { revisado_en: { $exists: true, $ne: null } },
          { enviado_en: { $exists: true, $ne: null } },
        ],
      })
      .sort({ revisado_en: -1, enviado_en: -1 })
      .lean();

    const fecha = respuesta?.revisado_en ?? respuesta?.enviado_en;

    return fecha
      ? new Date(fecha).toISOString().slice(0, 10)
      : '';
  }

  private porcentaje(completados: number, esperados: number) {
    if (esperados === 0) {
      return 0;
    }

    return Math.round((completados / esperados) * 1000) / 10;
  }
}
