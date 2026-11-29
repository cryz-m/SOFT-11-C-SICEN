import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

import { ESTADO_FORMULARIO } from '../../../common/estados';
import { Pregunta, PreguntaSchema } from './pregunta.schemas';

@Schema({
  timestamps: {
    createdAt: 'creado_en',
    updatedAt: 'actualizado_en',
  },
})
export class Formulario {
  @Prop({ required: true, unique: true, trim: true, uppercase: true })
  codigo: string;

  @Prop({ required: true, trim: true, minlength: 3, maxlength: 150 })
  nombre: string;

  @Prop({ required: true, min: 1, default: 1 })
  version: number;

  @Prop({
    required: true,
    type: String,
    enum: ESTADO_FORMULARIO,
    default: 'BORRADOR',
  })
  estado: string;

  @Prop({ type: [PreguntaSchema], default: [] })
  preguntas: Pregunta[];

  @Prop({ required: true, default: false })
  es_plantilla: boolean;

  @Prop({ type: Types.ObjectId, ref: 'Formulario', required: false })
  plantilla_origen_id?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Usuario', required: true })
  creado_por: Types.ObjectId;

  @Prop({ required: true, default: true })
  activo: boolean;
}

export type FormularioDocument = HydratedDocument<Formulario>;
export const FormularioSchema = SchemaFactory.createForClass(Formulario);

FormularioSchema.index({ codigo: 1 }, { unique: true });
FormularioSchema.index({ es_plantilla: 1, activo: 1 });
