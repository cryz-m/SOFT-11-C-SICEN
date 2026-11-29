import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { TIPO_DATO, TIPO_PREGUNTA } from '../../../common/estados';

@Schema({ _id: false })
export class Validaciones {
  @Prop()
  min?: number;

  @Prop()
  max?: number;

  @Prop()
  minSeleccion?: number;

  @Prop()
  maxSeleccion?: number;

  @Prop()
  patron?: string;

  @Prop({ type: String, enum: TIPO_DATO, default: 'TEXTO' })
  tipo_dato?: string;
}

export const ValidacionesSchema = SchemaFactory.createForClass(Validaciones);

@Schema({ _id: false })
export class Pregunta {
  @Prop({ required: true })
  id: string;

  @Prop({ required: false })
  codigo?: string;

  @Prop({ required: true, type: String, enum: TIPO_PREGUNTA })
  tipo: string;

  @Prop({ required: true, trim: true, minlength: 3, maxlength: 500 })
  enunciado: string;

  @Prop({ type: [String], default: [] })
  opciones: string[];

  @Prop({ required: true, default: true })
  obligatoria: boolean;

  @Prop({ required: true, min: 1 })
  orden: number;

  @Prop({ type: ValidacionesSchema })
  validaciones?: Validaciones;
}

export const PreguntaSchema = SchemaFactory.createForClass(Pregunta);
