import { HydratedDocument, Types } from 'mongoose';
import { Pregunta } from './pregunta.schemas';
export declare class Formulario {
    codigo: string;
    nombre: string;
    version: number;
    estado: string;
    preguntas: Pregunta[];
    es_plantilla: boolean;
    plantilla_origen_id?: Types.ObjectId;
    creado_por: Types.ObjectId;
    activo: boolean;
}
export type FormularioDocument = HydratedDocument<Formulario>;
export declare const FormularioSchema: import("mongoose").Schema<Formulario, import("mongoose").Model<Formulario, any, any, any, any, any, Formulario & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Formulario, import("mongoose").Document<unknown, {}, Formulario, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Formulario & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    codigo?: import("mongoose").SchemaDefinitionProperty<string, Formulario, import("mongoose").Document<unknown, {}, Formulario, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Formulario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    nombre?: import("mongoose").SchemaDefinitionProperty<string, Formulario, import("mongoose").Document<unknown, {}, Formulario, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Formulario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    version?: import("mongoose").SchemaDefinitionProperty<number, Formulario, import("mongoose").Document<unknown, {}, Formulario, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Formulario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    estado?: import("mongoose").SchemaDefinitionProperty<string, Formulario, import("mongoose").Document<unknown, {}, Formulario, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Formulario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    preguntas?: import("mongoose").SchemaDefinitionProperty<Pregunta[], Formulario, import("mongoose").Document<unknown, {}, Formulario, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Formulario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    es_plantilla?: import("mongoose").SchemaDefinitionProperty<boolean, Formulario, import("mongoose").Document<unknown, {}, Formulario, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Formulario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    plantilla_origen_id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, Formulario, import("mongoose").Document<unknown, {}, Formulario, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Formulario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    creado_por?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Formulario, import("mongoose").Document<unknown, {}, Formulario, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Formulario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    activo?: import("mongoose").SchemaDefinitionProperty<boolean, Formulario, import("mongoose").Document<unknown, {}, Formulario, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Formulario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Formulario>;
