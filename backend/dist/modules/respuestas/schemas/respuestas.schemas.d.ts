import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
export type RespuestaDocument = HydratedDocument<Respuesta>;
export declare enum EstadoRespuesta {
    BORRADOR = "BORRADOR",
    EN_REVISION = "EN_REVISION",
    SUBSANAR = "SUBSANAR",
    ACEPTADO = "ACEPTADO",
    FINALIZADO = "FINALIZADO"
}
export declare class RespuestaEmbebida {
    pregunta_id: string;
    tipo: string;
    valor: unknown;
    actualizado_en: Date;
}
export declare const RespuestaEmbebidaSchema: MongooseSchema<RespuestaEmbebida, import("mongoose").Model<RespuestaEmbebida, any, any, any, any, any, RespuestaEmbebida & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, RespuestaEmbebida, import("mongoose").Document<unknown, {}, RespuestaEmbebida, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<RespuestaEmbebida & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    pregunta_id?: import("mongoose").SchemaDefinitionProperty<string, RespuestaEmbebida, import("mongoose").Document<unknown, {}, RespuestaEmbebida, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RespuestaEmbebida & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    tipo?: import("mongoose").SchemaDefinitionProperty<string, RespuestaEmbebida, import("mongoose").Document<unknown, {}, RespuestaEmbebida, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RespuestaEmbebida & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    valor?: import("mongoose").SchemaDefinitionProperty<unknown, RespuestaEmbebida, import("mongoose").Document<unknown, {}, RespuestaEmbebida, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RespuestaEmbebida & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    actualizado_en?: import("mongoose").SchemaDefinitionProperty<Date, RespuestaEmbebida, import("mongoose").Document<unknown, {}, RespuestaEmbebida, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RespuestaEmbebida & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, RespuestaEmbebida>;
export declare class ObservacionEmbebida {
    pregunta_id: string;
    mensaje: string;
    autor_id: Types.ObjectId;
    autor_nombre: string;
    fecha: Date;
    estado: string;
}
export declare const ObservacionEmbebidaSchema: MongooseSchema<ObservacionEmbebida, import("mongoose").Model<ObservacionEmbebida, any, any, any, any, any, ObservacionEmbebida & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, ObservacionEmbebida, import("mongoose").Document<unknown, {}, ObservacionEmbebida, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<ObservacionEmbebida & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    pregunta_id?: import("mongoose").SchemaDefinitionProperty<string, ObservacionEmbebida, import("mongoose").Document<unknown, {}, ObservacionEmbebida, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ObservacionEmbebida & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    mensaje?: import("mongoose").SchemaDefinitionProperty<string, ObservacionEmbebida, import("mongoose").Document<unknown, {}, ObservacionEmbebida, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ObservacionEmbebida & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    autor_id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, ObservacionEmbebida, import("mongoose").Document<unknown, {}, ObservacionEmbebida, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ObservacionEmbebida & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    autor_nombre?: import("mongoose").SchemaDefinitionProperty<string, ObservacionEmbebida, import("mongoose").Document<unknown, {}, ObservacionEmbebida, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ObservacionEmbebida & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    fecha?: import("mongoose").SchemaDefinitionProperty<Date, ObservacionEmbebida, import("mongoose").Document<unknown, {}, ObservacionEmbebida, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ObservacionEmbebida & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    estado?: import("mongoose").SchemaDefinitionProperty<string, ObservacionEmbebida, import("mongoose").Document<unknown, {}, ObservacionEmbebida, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ObservacionEmbebida & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, ObservacionEmbebida>;
export declare class VersionEmbebida {
    numero: number;
    estado: string;
    respuestas: RespuestaEmbebida[];
    observaciones: ObservacionEmbebida[];
    autor_id: Types.ObjectId;
    autor_nombre: string;
    fecha: Date;
    comentario?: string;
}
export declare const VersionEmbebidaSchema: MongooseSchema<VersionEmbebida, import("mongoose").Model<VersionEmbebida, any, any, any, any, any, VersionEmbebida & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, VersionEmbebida, import("mongoose").Document<unknown, {}, VersionEmbebida, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<VersionEmbebida & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    numero?: import("mongoose").SchemaDefinitionProperty<number, VersionEmbebida, import("mongoose").Document<unknown, {}, VersionEmbebida, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<VersionEmbebida & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    estado?: import("mongoose").SchemaDefinitionProperty<string, VersionEmbebida, import("mongoose").Document<unknown, {}, VersionEmbebida, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<VersionEmbebida & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    respuestas?: import("mongoose").SchemaDefinitionProperty<RespuestaEmbebida[], VersionEmbebida, import("mongoose").Document<unknown, {}, VersionEmbebida, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<VersionEmbebida & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    observaciones?: import("mongoose").SchemaDefinitionProperty<ObservacionEmbebida[], VersionEmbebida, import("mongoose").Document<unknown, {}, VersionEmbebida, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<VersionEmbebida & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    autor_id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, VersionEmbebida, import("mongoose").Document<unknown, {}, VersionEmbebida, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<VersionEmbebida & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    autor_nombre?: import("mongoose").SchemaDefinitionProperty<string, VersionEmbebida, import("mongoose").Document<unknown, {}, VersionEmbebida, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<VersionEmbebida & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    fecha?: import("mongoose").SchemaDefinitionProperty<Date, VersionEmbebida, import("mongoose").Document<unknown, {}, VersionEmbebida, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<VersionEmbebida & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    comentario?: import("mongoose").SchemaDefinitionProperty<string | undefined, VersionEmbebida, import("mongoose").Document<unknown, {}, VersionEmbebida, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<VersionEmbebida & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, VersionEmbebida>;
export declare class Respuesta {
    codigo: string;
    censo_id: Types.ObjectId;
    centro_id: Types.ObjectId;
    formulario_id: Types.ObjectId;
    centro_snapshot: Record<string, unknown>;
    formulario_snapshot: Record<string, unknown>;
    estado: EstadoRespuesta;
    version_actual: number;
    respuestas: RespuestaEmbebida[];
    observaciones: ObservacionEmbebida[];
    versiones: VersionEmbebida[];
    enviado_en?: Date;
    revisado_en?: Date;
}
export declare const RespuestaSchema: MongooseSchema<Respuesta, import("mongoose").Model<Respuesta, any, any, any, any, any, Respuesta & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Respuesta, import("mongoose").Document<unknown, {}, Respuesta, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Respuesta & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    codigo?: import("mongoose").SchemaDefinitionProperty<string, Respuesta, import("mongoose").Document<unknown, {}, Respuesta, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Respuesta & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    censo_id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Respuesta, import("mongoose").Document<unknown, {}, Respuesta, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Respuesta & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    centro_id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Respuesta, import("mongoose").Document<unknown, {}, Respuesta, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Respuesta & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    formulario_id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Respuesta, import("mongoose").Document<unknown, {}, Respuesta, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Respuesta & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    centro_snapshot?: import("mongoose").SchemaDefinitionProperty<Record<string, unknown>, Respuesta, import("mongoose").Document<unknown, {}, Respuesta, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Respuesta & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    formulario_snapshot?: import("mongoose").SchemaDefinitionProperty<Record<string, unknown>, Respuesta, import("mongoose").Document<unknown, {}, Respuesta, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Respuesta & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    estado?: import("mongoose").SchemaDefinitionProperty<EstadoRespuesta, Respuesta, import("mongoose").Document<unknown, {}, Respuesta, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Respuesta & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    version_actual?: import("mongoose").SchemaDefinitionProperty<number, Respuesta, import("mongoose").Document<unknown, {}, Respuesta, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Respuesta & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    respuestas?: import("mongoose").SchemaDefinitionProperty<RespuestaEmbebida[], Respuesta, import("mongoose").Document<unknown, {}, Respuesta, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Respuesta & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    observaciones?: import("mongoose").SchemaDefinitionProperty<ObservacionEmbebida[], Respuesta, import("mongoose").Document<unknown, {}, Respuesta, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Respuesta & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    versiones?: import("mongoose").SchemaDefinitionProperty<VersionEmbebida[], Respuesta, import("mongoose").Document<unknown, {}, Respuesta, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Respuesta & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    enviado_en?: import("mongoose").SchemaDefinitionProperty<Date | undefined, Respuesta, import("mongoose").Document<unknown, {}, Respuesta, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Respuesta & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    revisado_en?: import("mongoose").SchemaDefinitionProperty<Date | undefined, Respuesta, import("mongoose").Document<unknown, {}, Respuesta, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Respuesta & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Respuesta>;
