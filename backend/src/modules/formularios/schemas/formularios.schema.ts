import { Prop, Schema } from "@nestjs/mongoose";
import { Types } from "mongoose";



@Schema()
export class Usuario {
    @Prop()
    codigo: string;

    @Prop()
    nombre: string;

    @Prop()
    version: number;

    // @Prop()
    // estado:String; Enum

    //@Prop()
    //preguntas: array

    @Prop()
    es_plantilla: boolean;

    // @Prop()
    // plantilla_origen_id: ObjectId

    // @Prop()
    // creado_por: ObjectId

    @Prop()
    creado_en: Date;

    @Prop()
    actualizado_en: Date;


}
