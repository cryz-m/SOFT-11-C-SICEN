import { UsuariosService } from './usuarios.service';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { AsignacionDto, EstadoUsuarioDto } from './dto/asignacion.dto';
export declare class UsuariosController {
    private readonly usuarios_service;
    constructor(usuarios_service: UsuariosService);
    findAll(rol?: string, estado?: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/usuario.schema").Usuario, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/usuario.schema").Usuario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>)[]>;
    create(dto: CreateUsuarioDto): Promise<import("./schemas/usuario.schema").Usuario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }>;
    findOne(id: string): Promise<import("mongoose").Document<unknown, {}, import("./schemas/usuario.schema").Usuario, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/usuario.schema").Usuario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
    cambiarEstado(id: string, dto: EstadoUsuarioDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/usuario.schema").Usuario, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/usuario.schema").Usuario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
    asignar(id: string, dto: AsignacionDto): Promise<import("./schemas/usuario.schema").Usuario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }>;
    update(id: string, dto: UpdateUsuarioDto): Promise<import("./schemas/usuario.schema").Usuario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }>;
}
