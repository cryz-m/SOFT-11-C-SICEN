import { FormulariosService } from './formularios.service';
import { CreateFormularioDto, DuplicarFormularioDto, UpdateFormularioDto } from './dto/formulario.dto';
export declare class FormulariosController {
    private readonly formularios_service;
    constructor(formularios_service: FormulariosService);
    findAll(estado?: string, es_plantilla?: string, activo?: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/formularios.schema").Formulario, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/formularios.schema").Formulario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>)[]>;
    create(dto: CreateFormularioDto): Promise<import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, import("./schemas/formularios.schema").Formulario, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/formularios.schema").Formulario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, import("./schemas/formularios.schema").Formulario, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/formularios.schema").Formulario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
    plantillas(): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/formularios.schema").Formulario, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/formularios.schema").Formulario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>)[]>;
    findOne(id: string): Promise<import("mongoose").Document<unknown, {}, import("./schemas/formularios.schema").Formulario, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/formularios.schema").Formulario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
    update(id: string, dto: UpdateFormularioDto): Promise<import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, import("./schemas/formularios.schema").Formulario, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/formularios.schema").Formulario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, import("./schemas/formularios.schema").Formulario, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/formularios.schema").Formulario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
    remove(id: string): Promise<{
        mensaje: string;
        formulario: import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, import("./schemas/formularios.schema").Formulario, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/formularios.schema").Formulario & {
            _id: import("mongoose").Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, import("./schemas/formularios.schema").Formulario, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/formularios.schema").Formulario & {
            _id: import("mongoose").Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        } & Required<{
            _id: import("mongoose").Types.ObjectId;
        }>;
    }>;
    duplicar(id: string, dto: DuplicarFormularioDto): Promise<import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, import("./schemas/formularios.schema").Formulario, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/formularios.schema").Formulario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, import("./schemas/formularios.schema").Formulario, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/formularios.schema").Formulario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
}
