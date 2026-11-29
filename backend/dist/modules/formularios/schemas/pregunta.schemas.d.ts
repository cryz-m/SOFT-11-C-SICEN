export declare class Validaciones {
    min?: number;
    max?: number;
    minSeleccion?: number;
    maxSeleccion?: number;
    patron?: string;
    tipo_dato?: string;
}
export declare const ValidacionesSchema: import("mongoose").Schema<Validaciones, import("mongoose").Model<Validaciones, any, any, any, any, any, Validaciones & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Validaciones, import("mongoose").Document<unknown, {}, Validaciones, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Validaciones & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    min?: import("mongoose").SchemaDefinitionProperty<number | undefined, Validaciones, import("mongoose").Document<unknown, {}, Validaciones, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Validaciones & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    max?: import("mongoose").SchemaDefinitionProperty<number | undefined, Validaciones, import("mongoose").Document<unknown, {}, Validaciones, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Validaciones & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    minSeleccion?: import("mongoose").SchemaDefinitionProperty<number | undefined, Validaciones, import("mongoose").Document<unknown, {}, Validaciones, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Validaciones & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    maxSeleccion?: import("mongoose").SchemaDefinitionProperty<number | undefined, Validaciones, import("mongoose").Document<unknown, {}, Validaciones, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Validaciones & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    patron?: import("mongoose").SchemaDefinitionProperty<string | undefined, Validaciones, import("mongoose").Document<unknown, {}, Validaciones, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Validaciones & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    tipo_dato?: import("mongoose").SchemaDefinitionProperty<string | undefined, Validaciones, import("mongoose").Document<unknown, {}, Validaciones, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Validaciones & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Validaciones>;
export declare class Pregunta {
    id: string;
    codigo?: string;
    tipo: string;
    enunciado: string;
    opciones: string[];
    obligatoria: boolean;
    orden: number;
    validaciones?: Validaciones;
}
export declare const PreguntaSchema: import("mongoose").Schema<Pregunta, import("mongoose").Model<Pregunta, any, any, any, any, any, Pregunta & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Pregunta, import("mongoose").Document<unknown, {}, Pregunta, {}, import("mongoose").DefaultSchemaOptions> & Pregunta & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, {
    id?: import("mongoose").SchemaDefinitionProperty<string, Pregunta, import("mongoose").Document<unknown, {}, Pregunta, {}, import("mongoose").DefaultSchemaOptions> & Pregunta & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }> | undefined;
    codigo?: import("mongoose").SchemaDefinitionProperty<string | undefined, Pregunta, import("mongoose").Document<unknown, {}, Pregunta, {}, import("mongoose").DefaultSchemaOptions> & Pregunta & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }> | undefined;
    tipo?: import("mongoose").SchemaDefinitionProperty<string, Pregunta, import("mongoose").Document<unknown, {}, Pregunta, {}, import("mongoose").DefaultSchemaOptions> & Pregunta & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }> | undefined;
    enunciado?: import("mongoose").SchemaDefinitionProperty<string, Pregunta, import("mongoose").Document<unknown, {}, Pregunta, {}, import("mongoose").DefaultSchemaOptions> & Pregunta & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }> | undefined;
    opciones?: import("mongoose").SchemaDefinitionProperty<string[], Pregunta, import("mongoose").Document<unknown, {}, Pregunta, {}, import("mongoose").DefaultSchemaOptions> & Pregunta & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }> | undefined;
    obligatoria?: import("mongoose").SchemaDefinitionProperty<boolean, Pregunta, import("mongoose").Document<unknown, {}, Pregunta, {}, import("mongoose").DefaultSchemaOptions> & Pregunta & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }> | undefined;
    orden?: import("mongoose").SchemaDefinitionProperty<number, Pregunta, import("mongoose").Document<unknown, {}, Pregunta, {}, import("mongoose").DefaultSchemaOptions> & Pregunta & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }> | undefined;
    validaciones?: import("mongoose").SchemaDefinitionProperty<Validaciones | undefined, Pregunta, import("mongoose").Document<unknown, {}, Pregunta, {}, import("mongoose").DefaultSchemaOptions> & Pregunta & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }> | undefined;
}, Pregunta>;
