import { Module } from '@nestjs/common';
import { CensosModule } from './modules/censos/censos.module';

import { HistorialModule } from './modules/historial/historial.module';
import { ReportesModule } from './modules/reportes/reportes.module';
import { RespuestasModule } from './modules/respuestas/respuestas.module';


import { AuthModule } from './modules/auth/auth.module';
import { UsuariosModule } from './modules/usuarios/usuarios.module';

import { ConfigModule, ConfigService }from '@nestjs/config'
import { MongooseModule }from '@nestjs/mongoose'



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
    CensosModule, 
    HistorialModule, 
    ReportesModule, 
    RespuestasModule,
    AuthModule,
    UsuariosModule,



  ]
  
})
export class AppModule {}