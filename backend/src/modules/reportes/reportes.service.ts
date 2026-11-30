import { Injectable } from '@nestjs/common';

export interface ReporteCenso {
  id: string;
  codigoCenso: string;
  nombreCenso: string;
  oferta: string;
  centrosAsignados: number;
  completados: number;
  enSubsanar: number;
  pendientes: number;
  porcentajeAvance: number;
}

interface RegionBase {
  region: string;
  centros: number;
  formulariosEsperados: number;
  completados: number;
  subsanar: number;
  enProceso: number;
}

export interface RegionConsolidada {
  region: string;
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
  regiones: RegionConsolidada[];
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

@Injectable()
export class ReportesService {
  private reportes: ReporteCenso[] = [
    {
      id: '1',
      codigoCenso: 'CEN-2026-01',
      nombreCenso: 'Censo de Matrícula 2026',
      oferta: 'Todos los niveles',
      centrosAsignados: 120,
      completados: 96,
      enSubsanar: 9,
      pendientes: 15,
      porcentajeAvance: 80,
    },
    {
      id: '2',
      codigoCenso: 'CEN-2026-02',
      nombreCenso: 'Censo de Dotación de Personal 2026',
      oferta: 'Todos los niveles',
      centrosAsignados: 120,
      completados: 60,
      enSubsanar: 12,
      pendientes: 48,
      porcentajeAvance: 50,
    },
    {
      id: '3',
      codigoCenso: 'CEN-2025-04',
      nombreCenso: 'Censo de Infraestructura 2025',
      oferta: 'Todos los niveles',
      centrosAsignados: 115,
      completados: 115,
      enSubsanar: 0,
      pendientes: 0,
      porcentajeAvance: 100,
    },
  ];

  private readonly fechaUltimoCorte = '2026-09-20';

  private readonly regionesBase: RegionBase[] = [
    {
      region: 'Región Central',
      centros: 412,
      formulariosEsperados: 1236,
      completados: 942,
      subsanar: 30,
      enProceso: 12,
    },
    {
      region: 'Región Norte',
      centros: 287,
      formulariosEsperados: 861,
      completados: 521,
      subsanar: 24,
      enProceso: 10,
    },
    {
      region: 'Región Sur',
      centros: 344,
      formulariosEsperados: 1032,
      completados: 640,
      subsanar: 18,
      enProceso: 12,
    },
    {
      region: 'Región Este y Caribe',
      centros: 241,
      formulariosEsperados: 723,
      completados: 458,
      subsanar: 12,
      enProceso: 6,
    },
  ];

  private readonly seguimiento: ReporteSeguimiento[] = [
    {
      codigoCenso: 'CEN-2026-01',
      codigoCentro: 'C-01',
      nombreCentro: 'Escuela Central',
      completados: 48,
      pendientes: 0,
      enSubsanar: 0,
      enProceso: 2,
      porcentajeAvance: 96,
    },
    {
      codigoCenso: 'CEN-2026-01',
      codigoCentro: 'C-02',
      nombreCentro: 'Escuela de Tibás',
      completados: 30,
      pendientes: 12,
      enSubsanar: 4,
      enProceso: 4,
      porcentajeAvance: 60,
    },
    {
      codigoCenso: 'CEN-2026-02',
      codigoCentro: 'C-01',
      nombreCentro: 'Escuela Central',
      completados: 20,
      pendientes: 25,
      enSubsanar: 5,
      enProceso: 0,
      porcentajeAvance: 40,
    },
    {
      codigoCenso: 'CEN-2026-02',
      codigoCentro: 'C-03',
      nombreCentro: 'Liceo de Alajuela',
      completados: 35,
      pendientes: 10,
      enSubsanar: 3,
      enProceso: 2,
      porcentajeAvance: 70,
    },
  ];

  private readonly cortes: ReporteCorte[] = [
    {
      fecha: '2026-09-20',
      codigoCentro: 'C-01',
      nombreCentro: 'Escuela Central',
      matricula: 520,
    },
    {
      fecha: '2026-09-20',
      codigoCentro: 'C-02',
      nombreCentro: 'Escuela de Tibás',
      matricula: 380,
    },
    {
      fecha: '2026-09-20',
      codigoCentro: 'C-03',
      nombreCentro: 'Liceo de Alajuela',
      matricula: 610,
    },
    {
      fecha: '2026-06-30',
      codigoCentro: 'C-01',
      nombreCentro: 'Escuela Central',
      matricula: 500,
    },
    {
      fecha: '2026-06-30',
      codigoCentro: 'C-02',
      nombreCentro: 'Escuela de Tibás',
      matricula: 370,
    },
  ];

  // Obtener todos los reportes (con filtro opcional por censo u oferta)
  obtenerReportes(censo?: string, oferta?: string): ReporteCenso[] {
    return this.reportes.filter((r) => {
      const coincideCenso = !censo || r.codigoCenso === censo;
      const coincideOferta = !oferta || r.oferta === oferta;
      return coincideCenso && coincideOferta;
    });
  }

  // Obtener resumen general de totales (para tarjetas KPI si la pantalla las tiene)
  obtenerResumen() {
    const totalCentros = this.reportes.reduce((acc, r) => acc + r.centrosAsignados, 0);
    const totalCompletados = this.reportes.reduce((acc, r) => acc + r.completados, 0);
    const totalSubsanar = this.reportes.reduce((acc, r) => acc + r.enSubsanar, 0);
    const totalPendientes = this.reportes.reduce((acc, r) => acc + r.pendientes, 0);

    return {
      totalCentros,
      totalCompletados,
      totalSubsanar,
      totalPendientes,
    };
  }

  obtenerSeguimiento(censo?: string, centro?: string): ReporteSeguimiento[] {
    return this.seguimiento.filter((reporte) => {
      const coincideCenso = !censo || reporte.codigoCenso === censo;
      const coincideCentro =
        !centro ||
        reporte.codigoCentro === centro ||
        reporte.nombreCentro === centro;

      return coincideCenso && coincideCentro;
    });
  }

  obtenerCortes(fecha?: string, centro?: string): RespuestaCortes {
    const fechaConsulta = fecha ?? this.fechaUltimoCorte;
    const cortes = this.cortes.filter((corte) => {
      const coincideFecha = corte.fecha === fechaConsulta;
      const coincideCentro =
        !centro ||
        corte.codigoCentro === centro ||
        corte.nombreCentro === centro;

      return coincideFecha && coincideCentro;
    });
    const totalMatricula = cortes.reduce(
      (acumulado, corte) => acumulado + corte.matricula,
      0,
    );
    const respuesta: RespuestaCortes = {
      fecha: fechaConsulta,
      alcance: centro ?? 'Todos los centros',
      cortes,
      totalMatricula,
    };

    if (cortes.length === 0) {
      respuesta.mensaje =
        'No hay datos para la fecha y el centro seleccionados.';
    }

    return respuesta;
  }

  obtenerConsolidado(region?: string): ConsolidadoReportes {
    const bases = region
      ? this.regionesBase.filter((base) => base.region === region)
      : this.regionesBase;
    const regiones = bases.map((base) => this.construirRegion(base));
    const total = this.calcularTotal(regiones);

    return {
      fechaUltimoCorte: this.fechaUltimoCorte,
      indicadores: {
        centrosRegistrados: total.centros,
        formulariosCompletados: total.completados,
        formulariosPendientes: total.pendientes,
        formulariosSubsanar: total.subsanar,
        formulariosEnProceso: total.enProceso,
      },
      regiones,
      total,
    };
  }

  obtenerUltimoCorte() {
    return { fechaUltimoCorte: this.fechaUltimoCorte };
  }

  obtenerFiltrosConsolidado() {
    const circuitos: string[] = [];
    const centros: string[] = [];

    return {
      regiones: this.regionesBase.map((base) => base.region),
      circuitos,
      centros,
    };
  }

  private construirRegion(base: RegionBase): RegionConsolidada {
    const pendientes =
      base.formulariosEsperados -
      base.completados -
      base.subsanar -
      base.enProceso;

    return {
      ...base,
      pendientes,
      porcentajeAvance: this.porcentaje(
        base.completados,
        base.formulariosEsperados,
      ),
    };
  }

  private calcularTotal(regiones: RegionConsolidada[]) {
    const total = regiones.reduce(
      (acumulado, region) => ({
        centros: acumulado.centros + region.centros,
        formulariosEsperados:
          acumulado.formulariosEsperados + region.formulariosEsperados,
        completados: acumulado.completados + region.completados,
        subsanar: acumulado.subsanar + region.subsanar,
        enProceso: acumulado.enProceso + region.enProceso,
        pendientes: acumulado.pendientes + region.pendientes,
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

    return {
      ...total,
      porcentajeAvance: this.porcentaje(
        total.completados,
        total.formulariosEsperados,
      ),
    };
  }

  private porcentaje(completados: number, esperados: number) {
    if (esperados === 0) {
      return 0;
    }

    return Math.round((completados / esperados) * 1000) / 10;
  }
}
