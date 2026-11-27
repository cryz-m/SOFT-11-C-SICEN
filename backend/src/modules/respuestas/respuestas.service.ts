import { Injectable, NotFoundException } from '@nestjs/common';

export interface RespuestaFormulario {
  id: string;
  codigoCenso: string;
  centroEducativo: string;
  codigoPresupuestario: string;
  formulario: string;
  fechaEnvio: string;
  estado: 'Remitido' | 'Aceptado' | 'Subsanar' | 'Finalizado';
  observacion: string;
  datos: Record<string, any>;
}

@Injectable()
export class RespuestasService {
  private respuestas: RespuestaFormulario[] = [
    {
      id: '1',
      codigoCenso: 'CEN-2026-01',
      centroEducativo: 'Escuela San Ramón Central',
      codigoPresupuestario: '1045',
      formulario: 'MOD-01 · Matrícula',
      fechaEnvio: '2026-11-20',
      estado: 'Remitido',
      observacion: '',
      datos: {
        matriculaTotal: 420,
        hombres: 215,
        mujeres: 205,
      },
    },
    {
      id: '2',
      codigoCenso: 'CEN-2026-01',
      centroEducativo: 'Liceo de Occidente',
      codigoPresupuestario: '2089',
      formulario: 'MOD-01 · Matrícula',
      fechaEnvio: '2026-11-18',
      estado: 'Aceptado',
      observacion: 'Datos verificados correctamente.',
      datos: {
        matriculaTotal: 680,
        hombres: 330,
        mujeres: 350,
      },
    },
    {
      id: '3',
      codigoCenso: 'CEN-2026-02',
      centroEducativo: 'Escuela Los Ángeles',
      codigoPresupuestario: '1102',
      formulario: 'MOD-02 · Dotación de Personal',
      fechaEnvio: '2026-11-19',
      estado: 'Subsanar',
      observacion: 'Falta desglosar el personal administrativo.',
      datos: {
        docentes: 18,
        administrativos: 0,
      },
    },
  ];

  // Obtener todas las respuestas (con filtro opcional por estado o centro)
  obtenerTodas(estado?: string): RespuestaFormulario[] {
    if (!estado) return this.respuestas;
    return this.respuestas.filter((r) => r.estado === estado);
  }

  // Crear / enviar una nueva respuesta (usado por el Encargado)
  crear(datos: Omit<RespuestaFormulario, 'id' | 'fechaEnvio' | 'estado' | 'observacion'>): RespuestaFormulario {
    const nueva: RespuestaFormulario = {
      id: Date.now().toString(),
      fechaEnvio: new Date().toISOString().slice(0, 10),
      estado: 'Remitido',
      observacion: '',
      ...datos,
    };
    this.respuestas.unshift(nueva);
    return nueva;
  }

  // Revisar respuesta: Aceptar o mandar a Subsanar con observación (usado por el Colaborador)
  revisar(
    id: string,
    estado: 'Aceptado' | 'Subsanar' | 'Finalizado',
    observacion: string = '',
  ): RespuestaFormulario {
    const respuesta = this.respuestas.find((r) => r.id === id);
    if (!respuesta) {
      throw new NotFoundException('Respuesta de formulario no encontrada');
    }
    respuesta.estado = estado;
    respuesta.observacion = observacion;
    return respuesta;
  }
}