// Esquema "Certificación": Define cómo se guarda el documento en MongoDB 
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'; // Decoradores para definir el esquema (@Schema, @Prop) y SchemaFactory para convertir la clase en un esquema de Mongoose
import { HydratedDocument, Mongoose, ObjectId } from 'mongoose';  // Tipo de TypeScript. Representa un documento ya leído de la BD
import { Types } from 'mongoose';
export type CensoDocument = Censos & Document;
export enum EstadoCenso {
  ABIERTO = 'ABIERTO',
  PAUSADO = 'PAUSADO',
  CERRADO = 'CERRADO',
}

/*
@Schema() indica que la clase es un esquema
@Prop() indica que la propiedad es un campo de la colección

*/
@Schema()
export class Censos{

  @Prop({ required: true, unique: true })
  codigo: string;

  @Prop({ required: true, minlength: 3, maxlength: 150 })
  nombre: string;

  @Prop({ type: [String], required: true })
  ofertas: string[];

  @Prop({ type: [{ type: Types.ObjectId }], required: true })
  formulario_ids: Types.ObjectId[];

  @Prop({ required: true })
  fecha_apertura: Date;

  @Prop({
    required: true,
    validate: {
      validator: function (this: Censos, value: Date) {
        return !this.fecha_apertura || value >= this.fecha_apertura;
      },
      message: 'La fecha de cierre debe ser mayor o igual a la fecha de apertura',
    },
  })
  fecha_cierre: Date;

  @Prop({ required: true, enum: Object.values(EstadoCenso) })
  estado: string;

  @Prop({ type: Types.ObjectId, required: true, ref: 'Usuario' })
  creado_por: Types.ObjectId;
}

export const CensoSchema = SchemaFactory.createForClass(Censos);