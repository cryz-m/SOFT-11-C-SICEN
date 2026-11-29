export declare class RespuestaEmbebidaDto {
    pregunta_id: string;
    tipo: string;
    valor: unknown;
    actualizado_en?: string;
}
export declare class GuardarRespuestaDto {
    respuestas: RespuestaEmbebidaDto[];
    origen: string;
}
export declare class EnviarRespuestaDto {
}
export declare class AceptarRespuestaDto {
}
