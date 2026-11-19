// DTO (Data Transfer Object): define QUÉ datos se aceptan y sus reglas.
// El ValidationPipe de main.ts lo aplica antes de llegar al controlador.

import {
  IsArray, IsDateString, IsMongoId, IsOptional, IsString,
  Length, ArrayMinSize, ArrayUnique,
} from 'class-validator';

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
}