import { TipoEntidad } from '../schemas/hsitorial.schemas';
export declare class ConsultarHistorialDto {
    actor_id?: string;
    centro_id?: string;
    censo_id?: string;
    entidad?: TipoEntidad;
    entidad_id?: string;
    desde?: string;
    hasta?: string;
    pagina?: number;
    limite?: number;
}
