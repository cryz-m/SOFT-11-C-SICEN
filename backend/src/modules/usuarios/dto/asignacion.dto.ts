import {
  ArrayUnique,
  IsArray,
  IsIn,
  IsMongoId,
  IsOptional,
} from 'class-validator';

import { ESTADO_USUARIO } from '../../../common/estados';

export class AsignacionDto {
  @IsOptional()
  @IsMongoId()
  centro_id?: string;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsMongoId({ each: true })
  centro_ids?: string[];
}

export class EstadoUsuarioDto {
  @IsIn(ESTADO_USUARIO)
  estado: string;
}
