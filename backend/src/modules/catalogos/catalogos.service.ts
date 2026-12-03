import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { TIPO_PREGUNTA } from '../../common/estados';
import { Centro, CentroDocument } from '../centros/schemas/centro.schema';

@Injectable()
export class CatalogosService {
  constructor(
    @InjectModel(Centro.name)
    private readonly centro_model: Model<CentroDocument>,
  ) {}

  tiposPregunta() {
    return TIPO_PREGUNTA.map((valor) => ({
      valor,
      etiqueta:
        valor === 'UNICA'
          ? 'Selección única'
          : valor === 'MULTIPLE'
            ? 'Selección múltiple'
            : 'Descripción',
    }));
  }

  async ofertasEducativas() {
    const ofertas = await this.centro_model.distinct('ofertas', {
      estado: 'ACTIVO',
    });

    return ofertas.sort();
  }
}
