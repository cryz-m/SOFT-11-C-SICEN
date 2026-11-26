import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

import { ESTADO_USUARIO } from '../../../common/estados';

@Schema({
  timestamps: {
    createdAt: 'creado_en',
    updatedAt: 'actualizado_en',
  },
})
export class Centro {
  @Prop({ required: true, unique: true, trim: true, uppercase: true })
  codigo: string;

  @Prop({ required: true, trim: true, minlength: 3, maxlength: 150 })
  nombre: string;

  @Prop({ required: true, trim: true })
  region: string;

  @Prop({ type: [String], default: [] })
  ofertas: string[];

  @Prop({
    type: Types.ObjectId,
    ref: 'Usuario',
    required: false,
  })
  encargado_id?: Types.ObjectId;

  @Prop({
    required: true,
    type: String,
    enum: ESTADO_USUARIO,
    default: 'ACTIVO',
  })
  estado: string;
}

export type CentroDocument = HydratedDocument<Centro>;
export const CentroSchema = SchemaFactory.createForClass(Centro);

CentroSchema.index({ codigo: 1 }, { unique: true });
CentroSchema.index(
  { encargado_id: 1 },
  {
    unique: true,
    partialFilterExpression: {
      encargado_id: { $type: 'objectId' },
    },
  },
);
