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

import { ROL_USUARIO } from '../../../common/estados';

export class CreateUsuarioDto {
  @IsString()
  @Length(2, 100)
  nombre: string;

  @IsEmail()
  correo: string;

  @IsString()
  @MinLength(1)
  password: string;

  @IsIn(ROL_USUARIO)
  rol: string;

  @IsOptional()
  @IsMongoId()
  centro_id?: string;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  circuito_ids?: string[];
}
