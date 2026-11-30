import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

export type EstadoRespuesta =
  | 'BORRADOR'
  | 'EN_REVISION'
  | 'SUBSANAR'
  | 'ACEPTADO'
  | 'FINALIZADO';

export interface RespuestaFormulario {
  id: string;
  codigoCenso: string;
  centroEducativo: string;
  codigoPresupuestario: string;
  formulario: string;
  fechaEnvio: string;
  estado: EstadoRespuesta;
  observacion: string;
  datos: Record<string, any>;
  versionActual?: number;
}

export interface VersionRespuesta {
  numero: number;
  estado: EstadoRespuesta;
  fecha: string;
  observacion: string;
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
      estado: 'EN_REVISION',
      observacion: '',
      datos: {
        matriculaTotal: 420,
        hombres: 215,
        mujeres: 205,
      },
      versionActual: 1,
    },
    {
      id: '2',
      codigoCenso: 'CEN-2026-01',
      centroEducativo: 'Liceo de Occidente',
      codigoPresupuestario: '2089',
      formulario: 'MOD-01 · Matrícula',
      fechaEnvio: '2026-11-18',
      estado: 'ACEPTADO',
      observacion: 'Datos verificados correctamente.',
      datos: {
        matriculaTotal: 680,
        hombres: 330,
        mujeres: 350,
      },
      versionActual: 1,
    },
    {
      id: '3',
      codigoCenso: 'CEN-2026-02',
      centroEducativo: 'Escuela Los Ángeles',
      codigoPresupuestario: '1102',
      formulario: 'MOD-02 · Dotación de Personal',
      fechaEnvio: '2026-11-19',
      estado: 'SUBSANAR',
      observacion: 'Falta desglosar el personal administrativo.',
      datos: {
        docentes: 18,
        administrativos: 0,
      },
      versionActual: 1,
    },
  ];

  obtenerTodas(estado?: string): RespuestaFormulario[] {
    if (!estado) {
      return this.respuestas;
    }

    return this.respuestas.filter((respuesta) => respuesta.estado === estado);
  }

  obtenerUna(id: string): RespuestaFormulario {
    const respuesta = this.respuestas.find((item) => item.id === id);

    if (!respuesta) {
      throw new NotFoundException('Respuesta de formulario no encontrada');
    }

    return respuesta;
  }

  crear(
    datos: Omit<
      RespuestaFormulario,
      'id' | 'fechaEnvio' | 'estado' | 'observacion' | 'versionActual'
    >,
  ): RespuestaFormulario {
    const nueva: RespuestaFormulario = {
      id: Date.now().toString(),
      fechaEnvio: new Date().toISOString().slice(0, 10),
      estado: 'BORRADOR',
      observacion: '',
      versionActual: 1,
      ...datos,
    };

    this.respuestas.unshift(nueva);
    return nueva;
  }

  actualizar(
    id: string,
    datos: Record<string, any>,
  ): RespuestaFormulario {
    const respuesta = this.obtenerUna(id);

    if (datos.datos && typeof datos.datos === 'object') {
      respuesta.datos = {
        ...respuesta.datos,
        ...datos.datos,
      };
    }

    if (datos.observacion !== undefined) {
      respuesta.observacion = datos.observacion;
    }

    return respuesta;
  }

  completitud(id: string) {
    const respuesta = this.obtenerUna(id);
    const campos = Object.entries(respuesta.datos);
    const faltantes = campos
      .filter(([, valor]) => valor === null || valor === undefined || valor === '')
      .map(([campo]) => campo);
    const porcentaje =
      campos.length === 0
        ? 100
        : Math.round(((campos.length - faltantes.length) / campos.length) * 100);

    return {
      completo: faltantes.length === 0,
      porcentaje,
      faltantes,
    };
  }

  enviar(id: string): RespuestaFormulario {
    const respuesta = this.obtenerUna(id);

    if (respuesta.estado !== 'BORRADOR') {
      throw new BadRequestException('Solo se puede enviar desde BORRADOR');
    }

    respuesta.estado = 'EN_REVISION';
    return respuesta;
  }

  reenviar(id: string): RespuestaFormulario {
    const respuesta = this.obtenerUna(id);

    if (respuesta.estado !== 'SUBSANAR') {
      throw new BadRequestException('Solo se puede reenviar desde SUBSANAR');
    }

    respuesta.estado = 'EN_REVISION';
    respuesta.observacion = '';
    respuesta.versionActual = (respuesta.versionActual ?? 1) + 1;
    return respuesta;
  }

  revisar(
    id: string,
    estado: 'ACEPTADO' | 'SUBSANAR' | 'FINALIZADO',
    observacion: string = '',
  ): RespuestaFormulario {
    const respuesta = this.obtenerUna(id);
    respuesta.estado = estado;
    respuesta.observacion = observacion;
    return respuesta;
  }

  obtenerObservaciones(id: string) {
    const respuesta = this.obtenerUna(id);

    if (!respuesta.observacion) {
      return [];
    }

    return [
      {
        campo: 'general',
        mensaje: respuesta.observacion,
        estado: respuesta.estado === 'SUBSANAR' ? 'PENDIENTE' : 'CORREGIDA',
      },
    ];
  }

  obtenerVersiones(id: string): VersionRespuesta[] {
    const respuesta = this.obtenerUna(id);
    const total = respuesta.versionActual ?? 1;

    return Array.from({ length: total }, (_, indice) => ({
      numero: total - indice,
      estado: indice === 0 ? respuesta.estado : 'EN_REVISION',
      fecha: respuesta.fechaEnvio,
      observacion: indice === 0 ? respuesta.observacion : '',
    }));
  }

  obtenerVersion(id: string, numero: number): VersionRespuesta {
    const version = this.obtenerVersiones(id).find(
      (item) => item.numero === numero,
    );

    if (!version) {
      throw new NotFoundException('Versión no encontrada');
    }

    return version;
  }
}
