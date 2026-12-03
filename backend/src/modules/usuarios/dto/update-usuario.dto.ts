import {
  ArrayUnique,
  IsArray,
  IsEmail,
  IsIn,
  IsMongoId,
  IsOptional,
  IsString,
  Length,
  MinLength,
} from 'class-validator';

import { ESTADO_USUARIO, ROL_USUARIO } from '../../../common/estados';

export class UpdateUsuarioDto {
  @IsOptional()
  @IsString()
  @Length(2, 100)
  nombre?: string;

  @IsOptional()
  @IsEmail()
  correo?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  password?: string;

  @IsOptional()
  @IsIn(ROL_USUARIO)
  rol?: string;

  @IsOptional()
  @IsMongoId()
  centro_id?: string;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  circuito_ids?: string[];

  @IsOptional()
  @IsIn(ESTADO_USUARIO)
  estado?: string;
}
