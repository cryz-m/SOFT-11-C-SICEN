import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

import { ESTADO_USUARIO, ROL_USUARIO } from '../../../common/estados';

@Schema({
  timestamps: {
    createdAt: 'creado_en',
    updatedAt: 'actualizado_en',
  },
})
export class Usuario {
  @Prop({ required: true, trim: true, minlength: 2, maxlength: 100 })
  nombre: string;

  @Prop({ required: true, trim: true, lowercase: true })
  correo: string;

  @Prop({ required: true, select: false })
  password_hash: string;

  @Prop({
    required: true,
    type: String,
    enum: ROL_USUARIO,
  })
  rol: string;

  @Prop({
    required: true,
    type: String,
    enum: ESTADO_USUARIO,
    default: 'ACTIVO',
  })
  estado: string;

  @Prop({
    type: Types.ObjectId,
    ref: 'Centro',
    required: function (this: Usuario) {
      return this.rol === 'ENCARGADO';
    },
  })
  centro_id?: Types.ObjectId;

  @Prop({
    type: [Types.ObjectId],
    ref: 'Centro',
    default: [],
  })
  centro_ids?: Types.ObjectId[];

  @Prop()
  ultimo_acceso_en?: Date;
}

export type UsuarioDocument = HydratedDocument<Usuario>;
export const UsuarioSchema = SchemaFactory.createForClass(Usuario);

UsuarioSchema.index({ correo: 1 }, { unique: true });
UsuarioSchema.index(
  { centro_id: 1 },
  {
    unique: true,
    partialFilterExpression: {
      centro_id: { $type: 'objectId' },
    },
  },
);
