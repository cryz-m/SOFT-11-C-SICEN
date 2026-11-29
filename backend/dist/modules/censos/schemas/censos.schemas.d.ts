import { Types } from 'mongoose';
export type CensoDocument = Censos & Document;
export declare enum EstadoCenso {
    ABIERTO = "ABIERTO",
    PAUSADO = "PAUSADO",
    CERRADO = "CERRADO"
}
export declare class Censos {
    codigo: string;
    nombre: string;
    ofertas: string[];
    formulario_ids: Types.ObjectId[];
    fecha_apertura: Date;
    fecha_cierre: Date;
    estado: string;
    creado_por: Types.ObjectId;
}
export declare const CensoSchema: import("mongoose").Schema<Censos, import("mongoose").Model<Censos, any, any, any, any, any, Censos & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Censos, import("mongoose").Document<unknown, {}, Censos, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Censos & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    codigo?: import("mongoose").SchemaDefinitionProperty<string, Censos, import("mongoose").Document<unknown, {}, Censos, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Censos & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    nombre?: import("mongoose").SchemaDefinitionProperty<string, Censos, import("mongoose").Document<unknown, {}, Censos, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Censos & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    ofertas?: import("mongoose").SchemaDefinitionProperty<string[], Censos, import("mongoose").Document<unknown, {}, Censos, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Censos & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    formulario_ids?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId[], Censos, import("mongoose").Document<unknown, {}, Censos, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Censos & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    fecha_apertura?: import("mongoose").SchemaDefinitionProperty<Date, Censos, import("mongoose").Document<unknown, {}, Censos, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Censos & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    fecha_cierre?: import("mongoose").SchemaDefinitionProperty<Date, Censos, import("mongoose").Document<unknown, {}, Censos, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Censos & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    estado?: import("mongoose").SchemaDefinitionProperty<string, Censos, import("mongoose").Document<unknown, {}, Censos, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Censos & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    creado_por?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Censos, import("mongoose").Document<unknown, {}, Censos, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Censos & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Censos>;
