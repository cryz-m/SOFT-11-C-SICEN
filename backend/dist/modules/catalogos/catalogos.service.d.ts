import { Model } from 'mongoose';
import { CentroDocument } from '../centros/schemas/centro.schema';
export declare class CatalogosService {
    private readonly centro_model;
    constructor(centro_model: Model<CentroDocument>);
    tiposPregunta(): {
        valor: string;
        etiqueta: string;
    }[];
    ofertasEducativas(): Promise<string[]>;
}
