import { Model, Types } from 'mongoose';
import { CreateFormularioDto, DuplicarFormularioDto, UpdateFormularioDto } from './dto/formulario.dto';
import { Formulario, FormularioDocument } from './schemas/formularios.schema';
export declare class FormulariosService {
    private readonly formulario_model;
    constructor(formulario_model: Model<FormularioDocument>);
    findAll(filtros?: {
        estado?: string;
        es_plantilla?: string;
        activo?: string;
    }): Promise<(import("mongoose").Document<unknown, {}, Formulario, {}, import("mongoose").DefaultSchemaOptions> & Formulario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: Types.ObjectId;
    }>)[]>;
    plantillas(): Promise<(import("mongoose").Document<unknown, {}, Formulario, {}, import("mongoose").DefaultSchemaOptions> & Formulario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: Types.ObjectId;
    }>)[]>;
    findOne(id: string): Promise<import("mongoose").Document<unknown, {}, Formulario, {}, import("mongoose").DefaultSchemaOptions> & Formulario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: Types.ObjectId;
    }>>;
    create(dto: CreateFormularioDto): Promise<import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, Formulario, {}, import("mongoose").DefaultSchemaOptions> & Formulario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, Formulario, {}, import("mongoose").DefaultSchemaOptions> & Formulario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: Types.ObjectId;
    }>>;
    update(id: string, dto: UpdateFormularioDto): Promise<import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, Formulario, {}, import("mongoose").DefaultSchemaOptions> & Formulario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, Formulario, {}, import("mongoose").DefaultSchemaOptions> & Formulario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: Types.ObjectId;
    }>>;
    remove(id: string): Promise<{
        mensaje: string;
        formulario: import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, Formulario, {}, import("mongoose").DefaultSchemaOptions> & Formulario & {
            _id: Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, Formulario, {}, import("mongoose").DefaultSchemaOptions> & Formulario & {
            _id: Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        } & Required<{
            _id: Types.ObjectId;
        }>;
    }>;
    duplicar(id: string, dto: DuplicarFormularioDto): Promise<import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, Formulario, {}, import("mongoose").DefaultSchemaOptions> & Formulario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, Formulario, {}, import("mongoose").DefaultSchemaOptions> & Formulario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: Types.ObjectId;
    }>>;
    private validarPreguntas;
    private normalizarPreguntas;
    private validarCreador;
    private validarId;
}
