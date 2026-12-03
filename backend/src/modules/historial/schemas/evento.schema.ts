import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

import { ENTIDAD_EVENTO } from '../../../common/estados';

@Schema({ collection: 'eventos' })
export class Evento {
  @Prop({ type: Date, required: true, default: Date.now })
  fecha: Date;

  @Prop({ type: Types.ObjectId, ref: 'Usuario', required: true })
  actor_id: Types.ObjectId;

  @Prop({ type: String, required: true })
  actor_nombre: string;

  @Prop({ type: String, required: true })
  accion: string;

  @Prop({ type: String, enum: ENTIDAD_EVENTO, required: true })
  entidad: string;

  @Prop({ type: Types.ObjectId, required: true })
  entidad_id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Centro' })
  centro_id?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Censos' })
  censo_id?: Types.ObjectId;

  @Prop({ type: Object })
  detalle?: Record<string, unknown>;
}

export type EventoDocument = HydratedDocument<Evento>;
export const EventoSchema = SchemaFactory.createForClass(Evento);

EventoSchema.index({ fecha: -1 });
EventoSchema.index({ centro_id: 1, fecha: -1 });
EventoSchema.index({ actor_id: 1, fecha: -1 });
EventoSchema.index({ censo_id: 1, fecha: -1 });
