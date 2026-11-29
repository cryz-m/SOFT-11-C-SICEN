export class CreateCentroDto {
  codigo: string;
  nombre: string;
  region: string;
  ofertas?: string[];
  estado?: string;
}

export class UpdateCentroDto {
  codigo?: string;
  nombre?: string;
  region?: string;
  ofertas?: string[];
  estado?: string;
}
