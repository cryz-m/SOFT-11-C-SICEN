import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsDateString,
  IsIn,
  IsMongoId,
  IsOptional,
  IsString,
  Length,
} from 'class-validator';

import { ESTADO_CENSO } from '../../../common/estados';

export class CrearCensoDto {
  @IsOptional()
  @IsString()
  @Length(1, 50)
  codigo?: string;

  @IsString()
  @Length(3, 150)
  nombre: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsString({ each: true })
  ofertas: string[];

  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsMongoId({ each: true })
  formulario_ids: string[];

  @IsDateString()
  fecha_apertura: string;

  @IsDateString()
  fecha_cierre: string;

  @IsOptional()
  @IsIn(ESTADO_CENSO)
  estado?: string;
}

export class ActualizarCensoDto {
  @IsOptional()
  @IsString()
  @Length(1, 50)
  codigo?: string;

  @IsOptional()
  @IsString()
  @Length(3, 150)
  nombre?: string;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsString({ each: true })
  ofertas?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsMongoId({ each: true })
  formulario_ids?: string[];

  @IsOptional()
  @IsDateString()
  fecha_apertura?: string;

  @IsOptional()
  @IsDateString()
  fecha_cierre?: string;

  @IsOptional()
  @IsIn(ESTADO_CENSO)
  estado?: string;
}
