import { CatalogosService } from './catalogos.service';
export declare class CatalogosController {
    private readonly catalogos_service;
    constructor(catalogos_service: CatalogosService);
    tiposPregunta(): {
        valor: string;
        etiqueta: string;
    }[];
}
export declare class OfertasController {
    private readonly catalogos_service;
    constructor(catalogos_service: CatalogosService);
    ofertasEducativas(): Promise<string[]>;
}
