export declare enum EstadoReporte {
    BORRADOR = "BORRADOR",
    EN_REVISION = "EN_REVISION",
    SUBSANAR = "SUBSANAR",
    ACEPTADO = "ACEPTADO",
    FINALIZADO = "FINALIZADO"
}
export declare class ConsultarSeguimientoDto {
    censo_id?: string;
    centro_id?: string;
    estado?: EstadoReporte;
    pagina?: number;
    limite?: number;
}
