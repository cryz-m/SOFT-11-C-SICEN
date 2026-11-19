import { Controller } from '@nestjs/common';
import { FormulariosService } from './formularios.service';

@Controller('formularios')
export class FormulariosController {
  constructor(private readonly formulariosService: FormulariosService) {}
}
