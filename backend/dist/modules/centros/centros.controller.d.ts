import { CentrosService } from './centros.service';
import { CreateCentroDto, UpdateCentroDto } from './dto/centro.dto';
export declare class CentrosController {
    private readonly centros_service;
    constructor(centros_service: CentrosService);
    findAll(region?: string, oferta?: string, estado?: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/centro.schema").Centro, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/centro.schema").Centro & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>)[]>;
    create(dto: CreateCentroDto): Promise<import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, import("./schemas/centro.schema").Centro, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/centro.schema").Centro & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, import("./schemas/centro.schema").Centro, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/centro.schema").Centro & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
    colaboradores(id: string): Promise<(import("mongoose").Document<unknown, {}, import("../usuarios/schemas/usuario.schema").Usuario, {}, import("mongoose").DefaultSchemaOptions> & import("../usuarios/schemas/usuario.schema").Usuario & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>)[]>;
    findOne(id: string): Promise<import("mongoose").Document<unknown, {}, import("./schemas/centro.schema").Centro, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/centro.schema").Centro & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
    update(id: string, dto: UpdateCentroDto): Promise<import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, import("./schemas/centro.schema").Centro, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/centro.schema").Centro & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, import("./schemas/centro.schema").Centro, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/centro.schema").Centro & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
}
