import { Injectable, NotFoundException } from '@nestjs/common';

export interface Censo {
  id: string;
  codigo: string;
  nombre: string;
  oferta: string;
  formulario: string;
  apertura: string;
  cierre: string;
  estado: 'ABIERTO' | 'PAUSADO' | 'CERRADO';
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
      estado: 'ABIERTO',
    },
    {
      id: '2',
      codigo: 'CEN-2026-02',
      nombre: 'Censo de Dotación de Personal 2026',
      oferta: 'Todos los niveles',
      formulario: 'MOD-02 · Dotación de Personal',
      apertura: '2026-02-01',
      cierre: '2026-11-15',
      estado: 'ABIERTO',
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
      estado: 'ABIERTO',
    };
    this.censos.push(nuevoCenso);
    return nuevoCenso;
  }

  
  obtenerUno(id: string): Censo {
    const censo = this.censos.find((c) => c.id === id);

    if (!censo) {
      throw new NotFoundException('Censo no encontrado');
    }

    return censo;
  }

  actualizar(
    id: string,
    datos: Partial<Omit<Censo, 'id' | 'codigo' | 'estado'>>,
  ): Censo {
    const censo = this.obtenerUno(id);

    if (datos.nombre !== undefined) {
      censo.nombre = datos.nombre;
    }
    if (datos.oferta !== undefined) {
      censo.oferta = datos.oferta;
    }
    if (datos.formulario !== undefined) {
      censo.formulario = datos.formulario;
    }
    if (datos.apertura !== undefined) {
      censo.apertura = datos.apertura;
    }
    if (datos.cierre !== undefined) {
      censo.cierre = datos.cierre;
    }

    return censo;
  }

  cambiarEstado(
    id: string,
    nuevoEstado: 'ABIERTO' | 'PAUSADO' | 'CERRADO',
  ): Censo {
    const censo = this.obtenerUno(id);
    censo.estado = nuevoEstado;
    return censo;
  }
}
