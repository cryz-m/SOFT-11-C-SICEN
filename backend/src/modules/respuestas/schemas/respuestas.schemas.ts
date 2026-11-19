
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type RespuestaDocument = HydratedDocument<Respuesta>;

export enum EstadoRespuesta {
  BORRADOR = 'BORRADOR',
  EN_REVISION = 'EN_REVISION',
  SUBSANAR = 'SUBSANAR',
  ACEPTADO = 'ACEPTADO',
  FINALIZADO = 'FINALIZADO',
}

// RESPUESTAS_EMBEBIDAS

@Schema({ _id: false })
export class RespuestaEmbebida {

  @Prop({ type: String, required: true })
  pregunta_id: string;

  @Prop({
    type: String,
    enum: ['UNICA', 'MULTIPLE', 'DESCRIPCION'],
    required: true,
  })
  tipo: string;

  @Prop({ type: MongooseSchema.Types.Mixed })
  valor: unknown;

  @Prop({ type: Date, required: true, default: Date.now })
  actualizado_en: Date;
}

export const RespuestaEmbebidaSchema =
  SchemaFactory.createForClass(RespuestaEmbebida);

// OBSERVACIONES_EMBEBIDAS

@Schema({ _id: false })
export class ObservacionEmbebida {

  @Prop({ type: String, required: true })
  pregunta_id: string;

  @Prop({ type: String, required: true, maxlength: 500 })
  mensaje: string;

  @Prop({
    type: Types.ObjectId,
    ref: 'Usuario',
    required: true,
  })
  autor_id: Types.ObjectId;

  @Prop({ type: String, required: true })
  autor_nombre: string;

  @Prop({ type: Date, required: true, default: Date.now })
  fecha: Date;

  @Prop({
    type: String,
    enum: ['PENDIENTE', 'CORREGIDA'],
    required: true,
  })
  estado: string;
}

export const ObservacionEmbebidaSchema =
  SchemaFactory.createForClass(ObservacionEmbebida);

// VERSIONES_EMBEBIDAS

@Schema({ _id: false })
export class VersionEmbebida {

  @Prop({ type: Number, required: true, min: 1 })
  numero: number;

  @Prop({ type: String, required: true })
  estado: string;

  @Prop({
    type: [RespuestaEmbebidaSchema],
    required: true,
    default: [],
  })
  respuestas: RespuestaEmbebida[];

  @Prop({
    type: [ObservacionEmbebidaSchema],
    default: [],
  })
  observaciones: ObservacionEmbebida[];

  @Prop({
    type: Types.ObjectId,
    ref: 'Usuario',
    required: true,
  })
  autor_id: Types.ObjectId;

  @Prop({ type: String, required: true })
  autor_nombre: string;

  @Prop({ type: Date, required: true, default: Date.now })
  fecha: Date;

  @Prop({ type: String, required: false })
  comentario?: string;
}

export const VersionEmbebidaSchema =
  SchemaFactory.createForClass(VersionEmbebida);

// COLECCIÓN RESPUESTAS

@Schema({
  collection: 'respuestas',
  versionKey: false,
})
export class Respuesta {

  @Prop({
    type: String,
    required: true,
    unique: true,
  })
  codigo: string;

  @Prop({
    type: Types.ObjectId,
    ref: 'Censo',
    required: true,
  })
  censo_id: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'Centro',
    required: true,
  })
  centro_id: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'Formulario',
    required: true,
  })
  formulario_id: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.Mixed,
    required: true,
  })
  centro_snapshot: Record<string, unknown>;

  @Prop({
    type: MongooseSchema.Types.Mixed,
    required: true,
  })
  formulario_snapshot: Record<string, unknown>;

  @Prop({
    type: String,
    enum: EstadoRespuesta,
    required: true,
  })
  estado: EstadoRespuesta;

  @Prop({
    type: Number,
    required: true,
    min: 1,
    default: 1,
  })
  version_actual: number;

  @Prop({
    type: [RespuestaEmbebidaSchema],
    required: true,
    default: [],
  })
  respuestas: RespuestaEmbebida[];

  @Prop({
    type: [ObservacionEmbebidaSchema],
    default: [],
  })
  observaciones: ObservacionEmbebida[];

  @Prop({
    type: [VersionEmbebidaSchema],
    default: [],
  })
  versiones: VersionEmbebida[];

  @Prop({ type: Date })
  enviado_en?: Date;

  @Prop({ type: Date })
  revisado_en?: Date;
}

export const RespuestaSchema =
  SchemaFactory.createForClass(Respuesta);

// Una respuesta por censo, centro y formulario.

RespuestaSchema.index(
  {
    censo_id: 1,
    centro_id: 1,
    formulario_id: 1,
  },
  { unique: true },
);

RespuestaSchema.index({
  centro_id: 1,
  estado: 1,
});

RespuestaSchema.index({
  censo_id: 1,
  estado: 1,
});
