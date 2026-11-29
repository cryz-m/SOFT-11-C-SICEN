import { HydratedDocument, Types } from 'mongoose';
export declare class Centro {
    codigo: string;
    nombre: string;
    region: string;
    ofertas: string[];
    encargado_id?: Types.ObjectId;
    estado: string;
}
export type CentroDocument = HydratedDocument<Centro>;
export declare const CentroSchema: import("mongoose").Schema<Centro, import("mongoose").Model<Centro, any, any, any, any, any, Centro & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Centro, import("mongoose").Document<unknown, {}, Centro, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Centro & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    codigo?: import("mongoose").SchemaDefinitionProperty<string, Centro, import("mongoose").Document<unknown, {}, Centro, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Centro & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    nombre?: import("mongoose").SchemaDefinitionProperty<string, Centro, import("mongoose").Document<unknown, {}, Centro, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Centro & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    region?: import("mongoose").SchemaDefinitionProperty<string, Centro, import("mongoose").Document<unknown, {}, Centro, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Centro & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    ofertas?: import("mongoose").SchemaDefinitionProperty<string[], Centro, import("mongoose").Document<unknown, {}, Centro, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Centro & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    encargado_id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, Centro, import("mongoose").Document<unknown, {}, Centro, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Centro & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    estado?: import("mongoose").SchemaDefinitionProperty<string, Centro, import("mongoose").Document<unknown, {}, Centro, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Centro & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Centro>;
