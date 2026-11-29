import { Model, Types } from 'mongoose';
import { CentroDocument } from '../centros/schemas/centro.schema';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { AsignacionDto } from './dto/asignacion.dto';
import { Usuario, UsuarioDocument } from './schemas/usuario.schema';
export declare class UsuariosService {
    private readonly usuario_model;
    private readonly centro_model;
    constructor(usuario_model: Model<UsuarioDocument>, centro_model: Model<CentroDocument>);
    findAll(filtros?: {
        rol?: string;
        estado?: string;
    }): Promise<(import("mongoose").Document<unknown, {}, Usuario, {}, import("mongoose").DefaultSchemaOptions> & Usuario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: Types.ObjectId;
    }>)[]>;
    findOne(id: string): Promise<import("mongoose").Document<unknown, {}, Usuario, {}, import("mongoose").DefaultSchemaOptions> & Usuario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: Types.ObjectId;
    }>>;
    create(dto: CreateUsuarioDto): Promise<Usuario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }>;
    update(id: string, dto: UpdateUsuarioDto): Promise<Usuario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }>;
    cambiarEstado(id: string, estado: string): Promise<import("mongoose").Document<unknown, {}, Usuario, {}, import("mongoose").DefaultSchemaOptions> & Usuario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: Types.ObjectId;
    }>>;
    asignar(id: string, dto: AsignacionDto): Promise<Usuario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }>;
    getUsuario(id: string): Promise<import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, Usuario, {}, import("mongoose").DefaultSchemaOptions> & Usuario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, Usuario, {}, import("mongoose").DefaultSchemaOptions> & Usuario & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: Types.ObjectId;
    }>>;
    getCentrosPermitidos(usuario_id: string): Promise<Types.ObjectId[] | null>;
    private validarCreacion;
    private obtenerCentro;
    private validarCentros;
    private validarId;
    private sanitizar;
}
