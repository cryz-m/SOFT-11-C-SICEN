import { Prop, Schema } from "@nestjs/mongoose";
import { Types } from "mongoose";

export const ESTADOS_PROYECTO = ['En curso', 'Finalizado']; // enum

@Schema()
export class Usuario {
    @Prop()
    nombre: string;

    @Prop()
    correo: string;

    @Prop()
    password_hash: string;

    @Prop()
    rol: string;

    // estado:String; Enum

    // centro_id: Types.

    // circuito_ids: 

    @Prop()
    ultimo_acceso_en: Date;


}
