import { Injectable, NotFoundException } from '@nestjs/common';

export interface Censo {
  id: string;
  codigo: string;
  nombre: string;
  oferta: string;
  formulario: string;
  apertura: string;
  cierre: string;
  estado: 'Abierto' | 'Pausado' | 'Cerrado';
}

@Injectable()
export class CensosService {
  
  private censos: Censo[] = [
    {
      id: '1',
      codigo: 'CEN-2026-01',
      nombre: 'Censo de Matrícula 2026',
      oferta: 'Todos los niveles',
      formulario: 'MOD-01 · Matrícula',
      apertura: '2026-01-15',
      cierre: '2026-10-30',
      estado: 'Abierto',
    },
    {
      id: '2',
      codigo: 'CEN-2026-02',
      nombre: 'Censo de Dotación de Personal 2026',
      oferta: 'Todos los niveles',
      formulario: 'MOD-02 · Dotación de Personal',
      apertura: '2026-02-01',
      cierre: '2026-11-15',
      estado: 'Abierto',
    },
  ];

  
  obtenerTodos(): Censo[] {
    return this.censos;
  }

  
  crear(datos: Omit<Censo, 'id' | 'codigo' | 'estado'>): Censo {
    const numero = String(this.censos.length + 1).padStart(2, '0');
    const nuevoCenso: Censo = {
      id: Date.now().toString(),
      codigo: `CEN-2026-${numero}`,
      nombre: datos.nombre,
      oferta: datos.oferta,
      formulario: datos.formulario,
      apertura: datos.apertura,
      cierre: datos.cierre,
      estado: 'Abierto',
    };
    this.censos.push(nuevoCenso);
    return nuevoCenso;
  }

  
  cambiarEstado(id: string, nuevoEstado: 'Abierto' | 'Pausado' | 'Cerrado'): Censo {
    const censo = this.censos.find((c) => c.id === id);
    if (!censo) {
      throw new NotFoundException('Censo no encontrado');
    }
    censo.estado = nuevoEstado;
    return censo;
  }
}
