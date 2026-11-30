import { BadRequestException, Injectable } from '@nestjs/common';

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
  usuario?: string;
}

@Injectable()
export class HistorialService {
  private registros: RegistroHistorial[] = [
    {
      id: '1',
      fecha: '2026-11-24 10:15',
      usuario: 'admin@mep.go.cr',
      rol: 'Administrador General',
      accion: 'Apertura de censo',
      detalle: 'Se abrió CEN-2026-01 · Censo de Matrícula 2026',
      centro: 'C-01',
      censo: 'CEN-2026-01',
    },
    {
      id: '2',
      fecha: '2026-11-23 16:40',
      usuario: 'colaborador@mep.go.cr',
      rol: 'Colaborador de Seguimiento',
      accion: 'Revisión de formulario',
      detalle: 'Formulario MOD-01 marcado como Aceptado',
      centro: 'C-02',
      censo: 'CEN-2026-01',
    },
  ];

  obtenerTodos(): RegistroHistorial[] {
    return this.registros;
  }

  obtenerPorUsuario(usuario: string): RegistroHistorial[] {
    return this.registros.filter((r) => r.usuario === usuario);
  }

  obtenerGestiones(filtros: FiltrosGestiones = {}): RegistroHistorial[] {
    return this.registros
      .filter((registro) => {
        const coincideCentro =
          !filtros.centro || registro.centro === filtros.centro;
        const coincideCenso =
          !filtros.censo || registro.censo === filtros.censo;
        const coincideUsuario =
          !filtros.usuario || registro.usuario === filtros.usuario;

        return coincideCentro && coincideCenso && coincideUsuario;
      })
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  }

  obtenerPropio(usuario?: string): RegistroHistorial[] {
    if (!usuario) {
      throw new BadRequestException('usuario es obligatorio');
    }

    return this.obtenerPorUsuario(usuario).sort((a, b) =>
      b.fecha.localeCompare(a.fecha),
    );
  }

  registrar(datos: Omit<RegistroHistorial, 'id' | 'fecha'>): RegistroHistorial {
    const nuevo: RegistroHistorial = {
      id: Date.now().toString(),
      fecha: new Date().toISOString().slice(0, 16).replace('T', ' '),
      ...datos,
    };
    this.registros.unshift(nuevo);
    return nuevo;
  }
}