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
}
