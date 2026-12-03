import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { setServers } from 'node:dns/promises';
import { AppModule } from './app.module.js';
 
async function bootstrap() {
  // Para el error querySrv ECONNREFUSED al conectarse a MongoDB Atlas.
  setServers(['1.1.1.1', '8.8.8.8']);
 
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api/v1');

  // Permite la comunicación entre el frontend y la API en orígenes distintos.
  const origenes = process.env.CORS_ORIGIN?.split(',')
    .map((origen) => origen.trim())
    .filter(Boolean);

  app.enableCors(origenes?.length ? { origin: origenes } : undefined);
 
  // Valida AUTOMÁTICAMENTE los datos que llegan, usando las reglas de los DTO.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,            // elimina los campos que no están en el DTO
      forbidNonWhitelisted: true, // y responde 400 si alguien envía campos de más
      transform: true,            // convierte los datos a los tipos del DTO
    }),
  );
 
  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log('Servidor corriendo en http://localhost:' + port + '/api/v1');
}

void bootstrap();