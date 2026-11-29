import {
  ArrayUnique,
  IsArray,
  IsIn,
  IsOptional,
  IsString,
  Length,
} from 'class-validator';

import { ESTADO_USUARIO } from '../../../common/estados';

export class CreateCentroDto {
  @IsString()
  @Length(1, 50)
  codigo: string;

  @IsString()
  @Length(3, 150)
  nombre: string;

  @IsString()
  @Length(1, 100)
  region: string;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  ofertas?: string[];

  @IsOptional()
  @IsIn(ESTADO_USUARIO)
  estado?: string;
}

export class UpdateCentroDto {
  @IsOptional()
  @IsString()
  @Length(1, 50)
  codigo?: string;

  @IsOptional()
  @IsString()
  @Length(3, 150)
  nombre?: string;

  @IsOptional()
  @IsString()
  @Length(1, 100)
  region?: string;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  ofertas?: string[];

  @IsOptional()
  @IsIn(ESTADO_USUARIO)
  estado?: string;
}
