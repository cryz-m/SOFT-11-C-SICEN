import {
  ArrayUnique,
  IsArray,
  IsIn,
  IsMongoId,
  IsOptional,
  IsString,
} from 'class-validator';

import { ESTADO_USUARIO } from '../../../common/estados';

export class AsignacionDto {
  @IsOptional()
  @IsMongoId()
  centro_id?: string;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  circuito_ids?: string[];
}

export class EstadoUsuarioDto {
  @IsIn(ESTADO_USUARIO)
  estado: string;
}
