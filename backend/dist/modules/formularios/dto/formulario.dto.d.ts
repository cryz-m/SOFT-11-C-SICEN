export declare class ValidacionesDto {
    min?: number;
    max?: number;
    minSeleccion?: number;
    maxSeleccion?: number;
    patron?: string;
    tipo_dato?: string;
}
export declare class PreguntaDto {
    id: string;
    codigo?: string;
    tipo: string;
    enunciado: string;
    opciones?: string[];
    obligatoria?: boolean;
    orden: number;
    validaciones?: ValidacionesDto;
}
export declare class CreateFormularioDto {
    codigo: string;
    nombre: string;
    version?: number;
    estado?: string;
    preguntas: PreguntaDto[];
    es_plantilla?: boolean;
    creado_por: string;
}
export declare class UpdateFormularioDto {
    codigo?: string;
    nombre?: string;
    version?: number;
    estado?: string;
    preguntas?: PreguntaDto[];
    es_plantilla?: boolean;
}
export declare class DuplicarFormularioDto {
    codigo: string;
    nombre: string;
    creado_por: string;
    es_plantilla?: boolean;
}
