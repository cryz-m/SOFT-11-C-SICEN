import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

import { AuthModule } from './modules/auth/auth.module';
import { CatalogosModule } from './modules/catalogos/catalogos.module';
import { CensosModule } from './modules/censos/censos.module';
import { CentrosModule } from './modules/centros/centros.module';
import { ConsultasModule } from './modules/consultas/consultas.module';
import { FormulariosModule } from './modules/formularios/formularios.module';
import { HistorialModule } from './modules/historial/historial.module';
import { PublicoModule } from './modules/publico/publico.module';
import { ReportesModule } from './modules/reportes/reportes.module';
import { RespuestasModule } from './modules/respuestas/respuestas.module';
import { UsuariosModule } from './modules/usuarios/usuarios.module';



@Module({
  imports: [
    
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.get<string>('MONGODB_URI'),
      }),
    }),
  
    // aquí van los Modulos Ej: AuthModule
    AuthModule,
    UsuariosModule,
    CentrosModule,
    ConsultasModule,
    FormulariosModule,
    CatalogosModule,
    PublicoModule,
    CensosModule,
    HistorialModule,
    ReportesModule,
    RespuestasModule,
  ]
})
export class AppModule {}