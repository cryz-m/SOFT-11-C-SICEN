import { Model } from 'mongoose';
import { Usuario, UsuarioDocument } from '../usuarios/schemas/usuario.schema';
import { LoginDto } from './dto/login.dto';
export declare class AuthService {
    private readonly usuario_model;
    constructor(usuario_model: Model<UsuarioDocument>);
    login(dto: LoginDto): Promise<Usuario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }>;
    logout(usuario_id?: string): Promise<{
        mensaje: string;
    }>;
    me(usuario_id: string): Promise<import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, Usuario, {}, import("mongoose").DefaultSchemaOptions> & Usuario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, Usuario, {}, import("mongoose").DefaultSchemaOptions> & Usuario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
    private sanitizar;
}
