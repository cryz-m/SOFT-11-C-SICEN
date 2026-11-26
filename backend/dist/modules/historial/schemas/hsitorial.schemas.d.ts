export declare enum TipoEntidad {
    USUARIO = "USUARIO",
    CENTRO = "CENTRO",
    CENSO = "CENSO",
    FORMULARIO = "FORMULARIO",
    RESPUESTA = "RESPUESTA",
    SESION = "SESION"
}
export declare class CrearEventoDto {
    actor_id: string;
    actor_nombre: string;
    accion: string;
    entidad: TipoEntidad;
    entidad_id: string;
    centro_id?: string;
    censo_id?: string;
    detalle?: Record<string, unknown>;
}
