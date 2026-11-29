import { Model, Types } from 'mongoose';
import { Usuario, UsuarioDocument } from '../usuarios/schemas/usuario.schema';
import { Centro, CentroDocument } from './schemas/centro.schema';
import { CreateCentroDto, UpdateCentroDto } from './dto/centro.dto';
export declare class CentrosService {
    private readonly centro_model;
    private readonly usuario_model;
    constructor(centro_model: Model<CentroDocument>, usuario_model: Model<UsuarioDocument>);
    findAll(filtros: {
        region?: string;
        oferta?: string;
        estado?: string;
    }): Promise<(import("mongoose").Document<unknown, {}, Centro, {}, import("mongoose").DefaultSchemaOptions> & Centro & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: Types.ObjectId;
    }>)[]>;
    findOne(id: string): Promise<import("mongoose").Document<unknown, {}, Centro, {}, import("mongoose").DefaultSchemaOptions> & Centro & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: Types.ObjectId;
    }>>;
    create(dto: CreateCentroDto): Promise<import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, Centro, {}, import("mongoose").DefaultSchemaOptions> & Centro & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, Centro, {}, import("mongoose").DefaultSchemaOptions> & Centro & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: Types.ObjectId;
    }>>;
    update(id: string, dto: UpdateCentroDto): Promise<import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, Centro, {}, import("mongoose").DefaultSchemaOptions> & Centro & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, Centro, {}, import("mongoose").DefaultSchemaOptions> & Centro & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: Types.ObjectId;
    }>>;
    colaboradores(id: string): Promise<(import("mongoose").Document<unknown, {}, Usuario, {}, import("mongoose").DefaultSchemaOptions> & Usuario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: Types.ObjectId;
    }>)[]>;
    getCentro(id: string): Promise<import("mongoose").Document<unknown, {}, Centro, {}, import("mongoose").DefaultSchemaOptions> & Centro & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: Types.ObjectId;
    }>>;
    private normalizarOfertas;
    private validarId;
}
